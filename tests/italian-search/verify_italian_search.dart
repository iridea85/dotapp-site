import 'dart:convert';
import 'catalog_search.dart';
import 'official_catalog.dart';
import 'historical_catalog.dart';
import 'catalog_search_baseline.dart' as baseline;

void main() {
  var checks=0;
  void check(bool result,String label){checks++;if(!result)throw StateError(label);}
  bool matches(String name,String query)=>catalogMatchesSearch(name:name,category:'',query:query);
  const pairs={
    'Lavender':'Lavanda','Peppermint':'Menta piperita',
    'Frankincense':'Incenso','Lemon':'Limone','Wild Orange':'Arancio',
    'Rosemary':'Rosmarino','Tea Tree':'Melaleuca',
  };
  for(final p in pairs.entries){
    check(matches(p.key,p.value),'Italian ${p.key} <- ${p.value}');
    check(matches(p.key,p.key),'English ${p.key}');
  }
  check(matches('Melaleuca','Tea Tree'),'Tea Tree reverse');
  for(final query in [' MÈNTA---PIPERITA ','MENTA   PIPERITA',"Menta'piperita",'mentapiperita','Me\u0301nta piperita']){
    check(matches('Peppermint',query),'Normalization $query');
  }
  check(matches('Himalayan Fir',"ABÈTE DELL'HIMALAYA"),'Accent/apostrophe');
  check(matches('Himalayan Fir','abete dellhimalaya'),'Joined apostrophe');
  for(final p in [['Peppermint','Rosmarino'],['Lavender','Incenso'],['Rosemary','Limone'],['Lemon','Menta piperita'],['Wild Orange','Lavanda'],['Frankincense','Tea Tree'],['Eucalyptus','Melaleuca'],['Peppermint','Spearmint'],['Lavender','Lavender Touch'],['Tea Tree','Tea Tree Touch'],['Olio privato senza alias','Incenso']]){
    check(!matches(p[0],p[1]),'False positive $p');
  }
  check(catalogMatchesSearch(name:'Nome personale',category:'',query:'Sinonimo italiano',additionalTerms:['Sinonimo italiano']),'Custom aliases');
  final translated=<String,String>{};
  final newlyRecognized=<String,String>{};
  for(final r in officialCatalogRecords){
    check(matches(r.officialName,r.catalogName),'Official reverse ${r.catalogName}');
    check(matches(r.catalogName,r.officialName),'Official English ${r.officialName}');
    if(normalizeCatalogSearch(r.catalogName)!=normalizeCatalogSearch(r.officialName)) {
      translated[r.catalogName]=r.officialName;
      if(!baseline.catalogMatchesSearch(name:r.officialName,category:'',query:r.catalogName)) newlyRecognized[r.catalogName]=r.officialName;
    }
  }
  for(final r in historicalCatalogRecords){
    for(final alias in [r.catalogName,r.displayName,...r.aliases])check(matches(r.displayName,alias),'History ${r.displayName}: $alias');
  }
  for(final r in catalogSearchAliases.entries){
    for(final alias in r.value){
      check(matches(r.key,alias),'Existing alias ${r.key}: $alias');
      check(matches(alias,r.key),'Reverse alias $alias: ${r.key}');
    }
  }
  // Every positive from the previously approved English search must survive.
  final names={...officialCatalogRecords.map((r)=>r.catalogName),...historicalCatalogRecords.map((r)=>r.catalogName),...catalogSearchAliases.keys};
  final queries={...pairs.keys,...pairs.values,'Touch','Blue','Lemon','Mint','Rose','On Guard','lav','menta',''};
  var retained=0;
  for(final name in names)for(final query in queries){
    if(baseline.catalogMatchesSearch(name:name,category:'',query:query)){
      check(matches(name,query),'English regression $name: $query');retained++;
    }
  }
  print(jsonEncode({'checks':checks,'result':'PASS','baseline_positive_matches_preserved':retained,'official_records_with_distinct_Italian_project_names':translated.length,'official_name_pairs':translated,'official_products_with_new_Italian_name_matches':newlyRecognized.length,'new_Italian_name_pairs':newlyRecognized,'examples':pairs,'sources':['official_catalog.dart (Italian price list 2026-09-01)','catalog_search.dart aliases already approved','historical_catalog.dart aliases already sourced']}));
}
