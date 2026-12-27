import 'dart:convert';

import 'package:http/http.dart' as http;

// Points at the local backend (see backend/README.md) during development.
// Swap for the deployed Cloud Run URL once the backend has one.
const backendBaseUrl = 'http://localhost:8080';

class ApiException implements Exception {
  ApiException(this.message);
  final String message;

  @override
  String toString() => message;
}

class ApiClient {
  Future<Map<String, dynamic>> postJson(
    String path,
    Map<String, dynamic> body,
  ) async {
    final http.Response response;
    try {
      response = await http.post(
        Uri.parse('$backendBaseUrl$path'),
        headers: const {'Content-Type': 'application/json'},
        body: jsonEncode(body),
      );
    } catch (_) {
      throw ApiException('Sunucuya ulaşılamadı: $backendBaseUrl');
    }

    if (response.statusCode >= 400) {
      throw ApiException('Sunucu hatası (${response.statusCode}): ${response.body}');
    }

    return jsonDecode(response.body) as Map<String, dynamic>;
  }
}
