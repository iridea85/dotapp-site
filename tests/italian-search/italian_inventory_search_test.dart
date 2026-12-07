import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:oils_inventory/main.dart';
import 'package:oils_inventory/catalog_search.dart';
import 'package:oils_inventory/catalog_shopping.dart';
import 'package:oils_inventory/custom_products.dart';

void main(){
  testWidgets('Italian and English queries find legacy English inventory names without writes',(t)async{
    t.view.physicalSize=const Size(390,950); t.view.devicePixelRatio=1;
    addTearDown(t.view.resetPhysicalSize);addTearDown(t.view.resetDevicePixelRatio);
    const pairs={'Lavender':'Lavanda','Peppermint':'Menta piperita','Frankincense':'Incenso','Lemon':'Limone','Wild Orange':'Arancio','Rosemary':'Rosmarino','Tea Tree':'Melaleuca'};
    final items=[for(var i=0;i<pairs.length;i++)InventoryItem(id:'fixture-$i',name:pairs.keys.elementAt(i),category:'Oli essenziali singoli',stock:i+1,openedQuantity:1,openedDate:'2026-10-01',trackOpening:true,targetReserve:3,notes:'Nota fittizia preservata',shoppingQuantity:2)];
    final saved={
      'doterra_inventory_v2':jsonEncode(items.map((e)=>e.toJson()).toList()),
      'oils_inventory_v1':'[{"id":"legacy","name":"Lavender","stock":7}]',
      catalogShoppingStorageKey:'[]',customProductsStorageKey:'[]',
      'doterra_personal_recipes_v1':'[]',
      'doterra_inventory_order_v1':jsonEncode(items.map((e)=>e.id).toList()),
      'DOTAPP_BACKUP_V1':'{"format":"DOTAPP_BACKUP_V1","fixture":"invariato"}',
    };
    SharedPreferences.setMockInitialValues(saved);
    await t.pumpWidget(const DoterraStockApp());await t.pumpAndSettle();
    final prefs=await SharedPreferences.getInstance();
    for(final e in saved.entries)expect(prefs.get(e.key),e.value,reason:'Startup ${e.key}');
    final search=find.byKey(const ValueKey('inventory-search'));
    for(var i=0;i<pairs.length;i++){
      final entry=pairs.entries.elementAt(i);
      for(final query in [entry.value,entry.key]){
        await t.ensureVisible(search);await t.enterText(search,query);await t.pumpAndSettle();
        final card=find.byKey(ValueKey('inventory-card-fixture-$i'));
        expect(card,findsOneWidget,reason:query);
        expect(find.descendant(of:card,matching:find.text(entry.key)),findsOneWidget,reason:'Card label unchanged');
        for(var j=0;j<pairs.length;j++)if(j!=i)expect(find.byKey(ValueKey('inventory-card-fixture-$j')),findsNothing,reason:'False positive $query');
      }
    }
    for(final query in [' MÈNTA---PIPERITA ','mentapiperita',"Menta'piperita"]){
      await t.enterText(search,query);await t.pumpAndSettle();
      expect(find.byKey(const ValueKey('inventory-card-fixture-1')),findsOneWidget,reason:query);
    }
    await t.enterText(search,'prodotto sicuramente assente');await t.pumpAndSettle();
    expect(find.text('Nessun prodotto trovato'),findsOneWidget);
    for(final e in saved.entries)expect(prefs.get(e.key),e.value,reason:'After search ${e.key}');
    expect(t.takeException(),isNull);
  });
  test('All three screen search entrypoints use the same matcher',(){
    expect(catalogMatchesSearch(name:'Peppermint',category:'Oli essenziali singoli',query:'Menta piperita'),isTrue);
    expect(catalogMatchesSearch(name:'Prodotto personale',category:'',query:'alias locale',additionalTerms:['alias locale']),isTrue);
  });
}
