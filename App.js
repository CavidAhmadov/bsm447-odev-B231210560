import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
} from 'react-native';

const API = 'https://dummyjson.com/products/category/groceries';

const PRODUCTS = [
  { id: '1', name: 'Mekanik Klavye', category: 'Aksesuar', price: '1.850 TL' },
  { id: '2', name: 'Kablosuz Mouse', category: 'Aksesuar', price: '950 TL' },
  { id: '3', name: '27 inç Monitör', category: 'Ekran', price: '7.400 TL' },
  { id: '4', name: 'USB-C Hub', category: 'Bağlantı', price: '620 TL' },
  { id: '5', name: 'Kulaklık Standı', category: 'Aksesuar', price: '410 TL' },
];

export default function App() {
  const [query, setQuery] = useState('');

  const filteredProducts = PRODUCTS.filter((product) =>
    product.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  const handleSearch = () => {
    console.log('Aranan:', query);
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          placeholder="Ürün ismi giriniz"
          style={styles.textinput}
          onChangeText={setQuery}
          value={query}
        />
        <TouchableOpacity style={styles.button} onPress={handleSearch}>
          <Text style={styles.buttonText}>Ara</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardMeta}>
              {item.category} • {item.price}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Aramanızla eşleşen ürün bulunamadı.
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 50,
    paddingHorizontal: 16,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  textinput: {
    flex: 1,
    backgroundColor: 'lightgrey',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  button: {
    backgroundColor: 'blue',
    borderRadius: 10,
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  listContent: {
    paddingBottom: 24,
    gap: 10,
  },
  card: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
  },
  cardTitle: {
    fontWeight: '600',
    fontSize: 15,
  },
  cardMeta: {
    color: '#475569',
    marginTop: 2,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#64748b',
  },
});
