import 'official_catalog.dart';
import 'historical_catalog.dart';

/// Alias usati dalla ricerca condivisa di Catalogo, Scorta e Lista spesa.
///
/// Non rinominano prodotti, non modificano l'inventario e non sono condivisi
/// con il riconoscimento foto/video.
const Map<String, List<String>> catalogSearchAliases = {
  'Arborvitae': ['Tuia', 'Thuja', 'Arbor vitae'],
  'Basilico': ['Basil'],
  'Bergamotto': ['Bergamot'],
  'Pepe nero': ['Black Pepper'],
  'Abete nero': ['Black Spruce'],
  'Loto blu Touch': ['Blue Lotus Touch', 'Blue Lotus Roll-On'],
  'Tanaceto blu': ['Blue Tansy'],
  'Cardamomo': ['Cardamom'],
  'Cedro Rosso': ['Legno di cedro', 'Cedarwood', 'Cedar Wood'],
  'Semi di sedano': ['Celery Seed'],
  'Cilantro': ['Foglie di coriandolo', 'Coriandolo foglie', 'Coriander Leaf'],
  'Cannella': ['Cinnamon', 'Cinnamon Bark'],
  'Citronella': ['Citronella oil'],
  'Salvia sclarea': ['Clary Sage'],
  'Chiodi di garofano': ['Clove'],
  'Copaiba': ['Copaiba oil'],
  'Copaiba Touch': ['Copaiba Roll-On'],
  'Coriandolo': ['Semi di coriandolo', 'Coriander', 'Coriander Seed'],
  'Cipresso': ['Cypress'],
  'Abete di Douglas': ['Abete Douglas', 'Douglas Fir'],
  'Eucalipto': ['Eucalyptus'],
  'Finocchio': ['Fennel', 'Fennel Finocchio'],
  'Incenso': ['Frankincense'],
  'Incenso Touch': ['Frankincense Touch', 'Frankincense Roll-On'],
  'Geranio': ['Geranium'],
  'Zenzero': ['Ginger'],
  'Pompelmo': ['Grapefruit'],
  'Mandarino verde': ['Green Mandarin'],
  'Legno di guaiaco': ['Guaiacwood', 'Guaiac Wood'],
  'Sandalo hawaiano': ['Hawaiian Sandalwood'],
  'Elicriso': ['Helichrysum'],
  'Elicriso Touch': ['Helichrysum Touch', 'Helichrysum Roll-On'],
  'Gelsomino Touch': ['Jasmine Touch', 'Jasmine Roll-On'],
  'Bacche di ginepro': ['Bacca di ginepro', 'Juniper Berry', 'Juniper Berries'],
  'Lavanda': ['Lavender'],
  'Lavanda Touch': ['Lavender Touch', 'Lavender Roll-On'],
  'Limone': ['Lemon'],
  'Limone Eucalipto': ['Eucalipto limone', 'Lemon Eucalyptus'],
  'Lemongrass': ['Lemon Grass', 'Citronella lemongrass'],
  'Lime': ['Lime oil'],
  'Vaniglia del Madagascar': ['Madagascar Vanilla', 'Vanilla'],
  'Magnolia Touch': ['Magnolia Roll-On'],
  'Maggiorana': ['Marjoram'],
  'Melissa': ['Lemon Balm'],
  'Mirra': ['Myrrh'],
  'Mirra Touch': ['Myrrh Touch', 'Myrrh Roll-On'],
  'Neroli Touch': ['Neroli Roll-On'],
  'Origano': ['Oregano'],
  'Origano Touch': ['Oregano Touch', 'Oregano Roll-On'],
  'Patchouli': ['Patchouly'],
  'Menta piperita': ['Peppermint'],
  'Perle di Menta piperita': [
    'Peppermint Beadlets',
    'Perline di Menta piperita',
  ],
  'Menta piperita Touch': ['Peppermint Touch', 'Peppermint Roll-On'],
  'Petitgrain': ['Petit Grain'],
  'Pepe rosa': ['Pink Pepper'],
  'Camomilla romana': ['Roman Chamomile'],
  'Rosa': ['Rose'],
  'Rosa Touch': ['Rose Touch', 'Rose Roll-On'],
  'Rosmarino': ['Rosemary'],
  'Sandalo': ['Sandalwood'],
  'Abete siberiano': ['Siberian Fir'],
  'Salvia spagnola': ['Spanish Sage'],
  'Menta Romana': ['Menta verde', 'Spearmint'],
  'Nardo': ['Spikenard'],
  'Tangerino': ['Tangerine'],
  'Tea Tree (Melaleuca)': ['Tea Tree', 'Melaleuca', 'Olio di Tea Tree'],
  'Tea Tree Touch': ['Tea Tree Melaleuca Touch', 'Tea Tree Roll-On'],
  'Timo': ['Thyme'],
  'Tulsi': ['Basilico sacro', 'Holy Basil', 'Sacred Basil'],
  'Curcuma': ['Turmeric'],
  'Vetiver': ['Vetivert'],
  'Arancio dolce': ['Arancio selvatico', 'Wild Orange', 'Sweet Orange'],
  'Millefoglio e melograno': ['Yarrow Pom', 'Yarrow Pomegranate', 'Yarrow|Pom'],
  'Ylang Ylang': ['Ylang-Ylang'],

  // Oli singoli storici mantenuti per compatibilità con gli inventari.
  'Echinacea': ['Coneflower'],
  'Palmarosa': ['Indian Geranium'],
  'Gelsomino': ['Jasmine'],
  'Nootka': ['Nootka Tree'],
  'Cananga': ['Cananga oil'],
  'Legno di ginepro rosso': ['Red Juniper Wood', 'Red Juniper'],
  'Abete dell’Himalaya': ['Abete Himalaya', 'Himalayan Fir'],
  'Anice stellato': ['Star Anise'],
  'Aneto': ['Dill'],
  'Menta bergamotto': ['Bergamot Mint'],
  'Litsea': ['May Chang'],
  'Valeriana': ['Valerian'],
  'Clementina': ['Clementine'],
  'Hinoki': ['Japanese Cypress'],
  'Mandarino rosso': ['Red Mandarin'],

  // Formati Touch/Roll-On e denominazioni commerciali ufficiali.
  'dōTERRA Brave™': ['Brave Touch', 'Brave Roll-On'],
  'dōTERRA Calmer™': ['Calmer Touch', 'Calmer Roll-On'],
  'ClaryCalm™ Roll-on': ['ClaryCalm', 'Clary Calm', 'ClaryCalm Touch'],
  'Deep Blue™ Roll-on': ['Deep Blue Roll On'],
  'dōTERRA Deep Blue™ Touch': ['Deep Blue Touch', 'Ice Blue Touch'],
  'dōTERRA HD Clear™ Roll-on': [
    'HD Clear',
    'HD Clear Touch',
    'HD Clear Topical Blend',
  ],
  'InTune™ Roll-on': ['InTune', 'In Tune', 'InTune Touch'],
  'On Guard™ Touch': ['On Guard Roll-On'],
  'dōTERRA PastTense™ Touch': ['PastTense', 'Past Tense', 'PastTense Roll-On'],
  'dōTERRA Rescuer™': ['Rescuer Touch', 'Rescuer Roll-On'],
  'dōTERRA Salubelle™': ['Salubelle Touch', 'Salubelle Roll-On', 'Immortelle', 'Immortelle Roll-On'],
  'dōTERRA Steady™': ['Steady Touch', 'Steady Roll-On'],
  'dōTERRA Stronger™': ['Stronger Touch', 'Stronger Roll-On'],
  'Tamer™': ['Tamer Touch', 'Tamer Roll-On'],
  'dōTERRA Thinker™': ['Thinker Touch', 'Thinker Roll-On'],
  'Whisper™ Touch': ['Whisper Roll-On'],
  'dōTERRA Adaptiv™ Touch': ['Adaptiv Roll-On'],
  'dōTERRA Air™ Touch': ['Air Roll-On', 'Breathe Touch', 'Breathe Roll-On', 'Easy Air Touch'],
  'dōTERRA Balance™ Touch': ['Balance Roll-On'],
  'dōTERRA Cheer™ Touch': ['Cheer Roll-On'],
  'dōTERRA Console™ Touch': ['Console Roll-On'],
  'dōTERRA Forgive™ Touch': ['Forgive Roll-On'],
  'dōTERRA Hope™ Touch': ['Hope Roll-On'],
  'dōTERRA Motivate™ Touch': ['Motivate Roll-On'],
  'dōTERRA Passion™ Touch': ['Passion Roll-On'],
  'dōTERRA Peace™ Touch': ['Peace Roll-On'],
  'dōTERRA Shinrin-Yoku™ Touch': ['Shinrin Yoku Touch', 'Shinrin Yoku Roll-On'],
  'Supermint™ Touch': ['Super Mint Touch', 'Supermint Roll-On'],
  'ZenGest™ Touch': ['DigestZen Touch', 'ZenGest Roll-On'],

  // Varianti commerciali o storiche utili nella ricerca delle miscele.
  'Air-X™': ['Air X', 'Clearify'],
  'AromaTouch™': ['Aroma Touch'],
  'Citrus Bliss™': ['Citrus Bliss Invigorating Blend'],
  'DDR Prime™': ['DDRPrime'],
  'Deep Blue™': ['DeepBlue', 'Ice Blue'],
  'RevitaZen™': ['Revita Zen'],
  'On Guard™': ['OnGuard', 'Protective Blend'],
  'dōTERRA Purify™': ['Purify Cleansing Blend'],
  'Supermint™': ['Super Mint'],
  'TerraShield™': ['Terra Shield', 'Terrashield Outdoor Blend'],
  'TerraShield™ Spray': ['Terra Shield Spray'],
  'ZenGest™': ['DigestZen', 'Digest Zen'],
  'ZendoCrine™': ['Zendocrine', 'Zendo Crine'],
  'dōTERRA Adaptiv™': ['Adaptive', 'Adaptiv Calming Blend'],
  'dōTERRA Air™': ['Breathe', 'Respiratory Blend', 'Easy Air'],
  'dōTERRA Balance™': ['Grounding Blend'],
  'dōTERRA Serenity™': ['Serenity Restful Blend', 'Lavender Peace'],
  'dōTERRA abode™': ['Abode'],
  'Spezie d’autunno': ['Harvest Spice', 'Autumn Spice'],
  'Miscela cucina messicana': ['Mexican Cuisine Blend'],
  'Spezie da forno': ['Baking Spice'],
  'Manuka Touch': ['Manuka Roll-On'],
  'Amāvī™ Touch': ['Amavi Touch', 'Amavi Roll-On'],
  'dōTERRA Serenity™ Touch': ['Serenity Roll-On'],
  'Beautiful Touch': ['Beautiful Roll-On'],
};

/// Numero di stringhe alias esplicite, utile per i test di regressione.
final int catalogSearchAliasCount = catalogSearchAliases.values.fold(
  0,
  (total, aliases) => total + aliases.length,
);

String normalizeCatalogSearch(String value) {
  var normalized = value.toLowerCase();
  const replacements = <String, String>{
    'à': 'a',
    'á': 'a',
    'â': 'a',
    'ä': 'a',
    'ã': 'a',
    'å': 'a',
    'ā': 'a',
    'è': 'e',
    'é': 'e',
    'ê': 'e',
    'ë': 'e',
    'ē': 'e',
    'ì': 'i',
    'í': 'i',
    'î': 'i',
    'ï': 'i',
    'ī': 'i',
    'ò': 'o',
    'ó': 'o',
    'ô': 'o',
    'ö': 'o',
    'õ': 'o',
    'ō': 'o',
    'ù': 'u',
    'ú': 'u',
    'û': 'u',
    'ü': 'u',
    'ū': 'u',
    'ç': 'c',
    'ñ': 'n',
  };
  replacements.forEach((source, target) {
    normalized = normalized.replaceAll(source, target);
  });
  normalized = normalized
      .replaceAll(RegExp(r'[™®©]'), ' ')
      .replaceAll(RegExp(r"[’'`´]"), ' ')
      .replaceAll(RegExp(r'[-–—_/|]+'), ' ')
      .replaceAll(RegExp(r'\bdoterra\b'), ' ')
      .replaceAll(RegExp(r'roll\s*on'), 'rollon')
      .replaceAll(RegExp(r'[^a-z0-9+]+'), ' ')
      .replaceAll(RegExp(r'\s+'), ' ')
      .trim();
  return normalized;
}

// Read-only name equivalences from the existing project data. Match complete
// product names, never ingredients or substrings, before expanding aliases.
// This does not change records, IDs, labels, storage or recognition services.
String _normalizeProductSearch(String value) => normalizeCatalogSearch(
  value.replaceAll(RegExp(r'[\u0300-\u036f]'), ''),
);

String _nameIdentity(String value) =>
    _normalizeProductSearch(value).replaceAll(' ', '');

final Map<String, Set<String>> _productSearchNames = () {
  final index = <String, Set<String>>{};
  void addGroup(Iterable<String> values) {
    final names = values.where((value) => value.trim().isNotEmpty).toSet();
    for (final name in names) {
      final identity = _nameIdentity(name);
      if (identity.isNotEmpty) {
        index.putIfAbsent(identity, () => <String>{}).addAll(names);
      }
    }
  }
  for (final entry in catalogSearchAliases.entries) {
    addGroup([entry.key, ...entry.value]);
  }
  for (final record in officialCatalogRecords) {
    addGroup([record.catalogName, record.officialName]);
  }
  for (final record in historicalCatalogRecords) {
    addGroup([record.catalogName, record.displayName, ...record.aliases]);
  }
  return index;
}();

/// Equivalences already sourced in the project; unknown names stay unchanged.
Iterable<String> productSearchAliasesFor(String name) =>
    _productSearchNames[_nameIdentity(name)] ?? const <String>[];

Iterable<String> _productSearchTerms({
  required String name,
  required String category,
  required Iterable<String> additionalTerms,
}) => [name, category, ...productSearchAliasesFor(name), ...additionalTerms];

String catalogSearchText({
  required String name,
  required String category,
  Iterable<String> additionalTerms = const <String>[],
}) => _normalizeProductSearch(_productSearchTerms(
  name: name, category: category, additionalTerms: additionalTerms,
).join(' '));

bool catalogMatchesSearch({
  required String name,
  required String category,
  required String query,
  Iterable<String> additionalTerms = const <String>[],
}) {
  final normalizedQuery = _normalizeProductSearch(query);
  if (normalizedQuery.isEmpty) return true;
  final searchable = catalogSearchText(
    name: name,
    category: category,
    additionalTerms: additionalTerms,
  );
  if (searchable.contains(normalizedQuery)) return true;

  // Preserve the approved word-order-independent search behavior.
  final words = normalizedQuery.split(' ').where((word) => word.isNotEmpty);
  if (words.every(searchable.contains)) return true;

  // Ignore separator differences within one name/alias, without joining two
  // unrelated aliases and creating a match across their boundary.
  final compactQuery = normalizedQuery.replaceAll(' ', '');
  return compactQuery.length >= 3 && _productSearchTerms(
    name: name, category: category, additionalTerms: additionalTerms,
  ).any((term) => _nameIdentity(term).contains(compactQuery));
}
