enum InsuranceBranch {
  trafik,
  kasko,
  dask,
  konut,
  saglik,
  yangin,
  nakliyat;

  String get label => switch (this) {
        InsuranceBranch.trafik => 'Trafik',
        InsuranceBranch.kasko => 'Kasko',
        InsuranceBranch.dask => 'DASK',
        InsuranceBranch.konut => 'Konut',
        InsuranceBranch.saglik => 'Sağlık',
        InsuranceBranch.yangin => 'Yangın',
        InsuranceBranch.nakliyat => 'Nakliyat',
      };
}

class AgencyCredentials {
  const AgencyCredentials({required this.username, required this.password});

  final String username;
  final String password;

  Map<String, dynamic> toJson() => {'username': username, 'password': password};
}

class QuoteResult {
  const QuoteResult({
    required this.insurerId,
    required this.premium,
    required this.currency,
    required this.coverageSummary,
  });

  factory QuoteResult.fromJson(Map<String, dynamic> json) => QuoteResult(
        insurerId: json['insurerId'] as String,
        premium: (json['premium'] as num).toDouble(),
        currency: json['currency'] as String,
        coverageSummary: json['coverageSummary'] as String,
      );

  final String insurerId;
  final double premium;
  final String currency;
  final String coverageSummary;
}

class QuoteError {
  const QuoteError({required this.insurerId, required this.reason});

  factory QuoteError.fromJson(Map<String, dynamic> json) => QuoteError(
        insurerId: json['insurerId'] as String,
        reason: json['reason'] as String,
      );

  final String insurerId;
  final String reason;
}

class QuoteAggregate {
  const QuoteAggregate({required this.results, required this.errors});

  factory QuoteAggregate.fromJson(Map<String, dynamic> json) => QuoteAggregate(
        results: (json['results'] as List)
            .map((e) => QuoteResult.fromJson(e as Map<String, dynamic>))
            .toList(),
        errors: (json['errors'] as List)
            .map((e) => QuoteError.fromJson(e as Map<String, dynamic>))
            .toList(),
      );

  final List<QuoteResult> results;
  final List<QuoteError> errors;
}
