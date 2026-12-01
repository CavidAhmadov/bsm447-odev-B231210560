import { useState,useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image
} from 'react-native';


const API = 'https://dummyjson.com/products/category/groceries';



export default function App() {
  const [query, setQuery] = useState('');
  const [products,setProducts]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState(null);
  const [visibleCount, setVisibleCount] = useState(10); // Başlangıçta 10 ürün göster

useEffect(() => {
    fetch(API)
      .then((response) => response.json())
      .then((data) => {
        setProducts(data.products);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Veri çekme hatası:', error);
        setError('Ürünler yüklenemedi.');
        setLoading(false);
      });
  }, []);
  
  const filteredProducts = products.filter((product) =>
  product.title.toLowerCase().includes(query.trim().toLowerCase())
);
  //Sadece visibleCount kadar ürünü kes (dilimle)
  const visibleProducts = filteredProducts.slice(0, visibleCount); // Sadece görünür ürünleri al

  const handleSearch = () => {
    console.log('Aranan:', query);

  };

  const handleQueryChange=(text) =>{
    setQuery(text);
    setVisibleCount(10); // Arama yapıldığında görünür ürün sayısını sıfırlas
  }

  const handleLoadMore=()=>{
    if(visibleCount<filteredProducts.length){
      setVisibleCount(prevCount => prevCount + 10); // 10 ürün daha göster
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          placeholder="Ürün ismi giriniz"
          style={styles.textinput}
          onChangeText={handleQueryChange}
          value={query}
        />
        <TouchableOpacity style={styles.button} onPress={handleSearch}>
          <Text style={styles.buttonText}>Ara</Text>
        </TouchableOpacity>
      </View>

   {!loading && !error && (
        <Text style={styles.countText}>
          {filteredProducts.length} kayıt
        </Text>
      )}

      <FlatList
        data={visibleProducts}
        keyExtractor={(item) => item.id.toString()}  //Anahtar
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image source={{uri:item.thumbnail}} style={styles.thumbnail}/>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardMeta}>
              {item.category} • {item.price}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.emptyText}>
              Sonuç bulunamadı
            </Text>
          ) : null
        }
        // 4. Listenin en altında "Daha fazla" düğmesi (Gösterilecek ürün kaldıysa görünür)
        ListFooterComponent={
          visibleCount < filteredProducts.length ? (
            <TouchableOpacity style={styles.loadMoreBtn} onPress={handleLoadMore}>
              <Text style={styles.loadMoreText}>
                Daha fazla ({visibleProducts.length} / {filteredProducts.length})
              </Text>
            </TouchableOpacity>
          ) : null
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
  loadMoreBtn: {
    backgroundColor: 'blue',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  loadMoreText: {
    color: 'white',
    fontWeight: '600',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  listContent: {
    paddingBottom: 60,
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems:'center',
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    gap:10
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
  thumbnail: {
  width: 56,
  height: 56,
  borderRadius: 8,
  backgroundColor: '#e2e8f0',
},
countText: {  
  fontSize: 16,
  fontweqight: '500',
  color:'#334155',
  marginBottom: 8,
}
});
