import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api_client.dart';
import 'models.dart';
import 'quotes_repository.dart';

final apiClientProvider = Provider<ApiClient>((ref) => ApiClient());

final quotesRepositoryProvider = Provider<QuotesRepository>(
  (ref) => QuotesRepository(ref.watch(apiClientProvider)),
);

sealed class QuotesState {
  const QuotesState();
}

class QuotesIdle extends QuotesState {
  const QuotesIdle();
}

class QuotesLoading extends QuotesState {
  const QuotesLoading();
}

class QuotesLoaded extends QuotesState {
  const QuotesLoaded(this.aggregate);
  final QuoteAggregate aggregate;
}

class QuotesFailed extends QuotesState {
  const QuotesFailed(this.message);
  final String message;
}

class QuotesController extends Notifier<QuotesState> {
  @override
  QuotesState build() => const QuotesIdle();

  Future<void> submit({
    required InsuranceBranch branch,
    required Map<String, String> params,
    required Map<String, AgencyCredentials> credentialsByInsurer,
  }) async {
    state = const QuotesLoading();
    try {
      final aggregate = await ref.read(quotesRepositoryProvider).collectQuotes(
            branch: branch,
            params: params,
            credentialsByInsurer: credentialsByInsurer,
          );
      state = QuotesLoaded(aggregate);
    } catch (e) {
      state = QuotesFailed(e.toString());
    }
  }
}

final quotesControllerProvider = NotifierProvider<QuotesController, QuotesState>(
  QuotesController.new,
);
