import '../../core/api_client.dart';
import 'models.dart';

class QuotesRepository {
  QuotesRepository(this._apiClient);

  final ApiClient _apiClient;

  Future<QuoteAggregate> collectQuotes({
    required InsuranceBranch branch,
    required Map<String, String> params,
    required Map<String, AgencyCredentials> credentialsByInsurer,
  }) async {
    final json = await _apiClient.postJson('/quotes', {
      'request': {
        'branch': branch.name,
        'params': params,
      },
      'credentialsByInsurer': credentialsByInsurer.map(
        (insurerId, credentials) => MapEntry(insurerId, credentials.toJson()),
      ),
    });

    return QuoteAggregate.fromJson(json);
  }
}
