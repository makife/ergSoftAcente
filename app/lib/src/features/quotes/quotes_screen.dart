import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'models.dart';
import 'providers.dart';

class QuotesScreen extends ConsumerStatefulWidget {
  const QuotesScreen({super.key});

  @override
  ConsumerState<QuotesScreen> createState() => _QuotesScreenState();
}

class _QuotesScreenState extends ConsumerState<QuotesScreen> {
  final _formKey = GlobalKey<FormState>();
  final _plakaController = TextEditingController();
  final _usernameController = TextEditingController();
  final _passwordController = TextEditingController();
  InsuranceBranch _branch = InsuranceBranch.trafik;

  @override
  void dispose() {
    _plakaController.dispose();
    _usernameController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  void _submit() {
    if (!_formKey.currentState!.validate()) return;

    ref.read(quotesControllerProvider.notifier).submit(
      branch: _branch,
      params: {'plaka': _plakaController.text.trim()},
      credentialsByInsurer: {
        // Only the mock connector is registered on the backend today; real
        // insurer entries get added here once their credential-handling UX
        // (secure storage, per-insurer fields) is built.
        'mock-insurer': AgencyCredentials(
          username: _usernameController.text.trim(),
          password: _passwordController.text,
        ),
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(quotesControllerProvider);

    return Padding(
      padding: const EdgeInsets.all(24),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 320,
            child: _QuoteForm(
              formKey: _formKey,
              branch: _branch,
              onBranchChanged: (value) => setState(() => _branch = value),
              plakaController: _plakaController,
              usernameController: _usernameController,
              passwordController: _passwordController,
              isLoading: state is QuotesLoading,
              onSubmit: _submit,
            ),
          ),
          const SizedBox(width: 32),
          Expanded(child: _QuoteResults(state: state)),
        ],
      ),
    );
  }
}

class _QuoteForm extends StatelessWidget {
  const _QuoteForm({
    required this.formKey,
    required this.branch,
    required this.onBranchChanged,
    required this.plakaController,
    required this.usernameController,
    required this.passwordController,
    required this.isLoading,
    required this.onSubmit,
  });

  final GlobalKey<FormState> formKey;
  final InsuranceBranch branch;
  final ValueChanged<InsuranceBranch> onBranchChanged;
  final TextEditingController plakaController;
  final TextEditingController usernameController;
  final TextEditingController passwordController;
  final bool isLoading;
  final VoidCallback onSubmit;

  String? _required(String? value) =>
      (value == null || value.trim().isEmpty) ? 'Zorunlu alan' : null;

  @override
  Widget build(BuildContext context) {
    return Form(
      key: formKey,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Teklif Al', style: Theme.of(context).textTheme.headlineSmall),
          const SizedBox(height: 16),
          DropdownButtonFormField<InsuranceBranch>(
            initialValue: branch,
            decoration: const InputDecoration(labelText: 'Branş'),
            items: [
              for (final b in InsuranceBranch.values)
                DropdownMenuItem(value: b, child: Text(b.label)),
            ],
            onChanged: (value) {
              if (value != null) onBranchChanged(value);
            },
          ),
          const SizedBox(height: 16),
          TextFormField(
            controller: plakaController,
            decoration: const InputDecoration(labelText: 'Plaka'),
            validator: _required,
          ),
          const SizedBox(height: 24),
          Text('Acente Giriş Bilgileri', style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 8),
          TextFormField(
            controller: usernameController,
            decoration: const InputDecoration(labelText: 'Kullanıcı adı'),
            validator: _required,
          ),
          const SizedBox(height: 16),
          TextFormField(
            controller: passwordController,
            decoration: const InputDecoration(labelText: 'Şifre'),
            obscureText: true,
            validator: _required,
          ),
          const SizedBox(height: 24),
          FilledButton(
            onPressed: isLoading ? null : onSubmit,
            child: isLoading
                ? const SizedBox(
                    width: 16,
                    height: 16,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                : const Text('Teklifleri Getir'),
          ),
        ],
      ),
    );
  }
}

class _QuoteResults extends StatelessWidget {
  const _QuoteResults({required this.state});

  final QuotesState state;

  @override
  Widget build(BuildContext context) {
    return switch (state) {
      QuotesIdle() => const Center(child: Text('Teklif almak için formu doldurun.')),
      QuotesLoading() => const Center(child: CircularProgressIndicator()),
      QuotesFailed(:final message) => Center(
          child: Text(message, style: TextStyle(color: Theme.of(context).colorScheme.error)),
        ),
      QuotesLoaded(:final aggregate) => _ResultsTable(aggregate: aggregate),
    };
  }
}

class _ResultsTable extends StatelessWidget {
  const _ResultsTable({required this.aggregate});

  final QuoteAggregate aggregate;

  @override
  Widget build(BuildContext context) {
    final sortedResults = [...aggregate.results]
      ..sort((a, b) => a.premium.compareTo(b.premium));

    return SingleChildScrollView(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (sortedResults.isNotEmpty)
            DataTable(
              columns: const [
                DataColumn(label: Text('Sigorta Şirketi')),
                DataColumn(label: Text('Prim')),
                DataColumn(label: Text('Teminat')),
              ],
              rows: [
                for (final result in sortedResults)
                  DataRow(cells: [
                    DataCell(Text(result.insurerId)),
                    DataCell(Text('${result.premium.toStringAsFixed(2)} ${result.currency}')),
                    DataCell(Text(result.coverageSummary)),
                  ]),
              ],
            ),
          if (aggregate.errors.isNotEmpty) ...[
            const SizedBox(height: 24),
            Text(
              'Teklif alınamayan şirketler',
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: 8),
            for (final error in aggregate.errors)
              Text('${error.insurerId}: ${error.reason}'),
          ],
        ],
      ),
    );
  }
}
