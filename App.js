import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  Keyboard,
  Switch,
  ActivityIndicator,
  Alert
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Ionicons} from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API = 'https://dummyjson.com/products/category/groceries?limit=0';
const Stack = createNativeStackNavigator();
const Tab=createBottomTabNavigator();

function HomeScreen({ navigation }) { //Listeleme sayfası
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visibleCount, setVisibleCount] = useState(10);
  const [issorted,setissorted]=useState(false); //sortlama isi yapmak icin 


  const Fetch=()=>{
    fetch(API).then((response)=>{
      if(!response.ok){
        throw new Error('HTTP hatasi')
      }
    }).then((data)=>{
      setProducts(data.products || []);
      setLoading(false);
    }).catch((err)=>{
      console.error('Veri cekme hatasi',err);
      setError('Baglanti yok')
      setLoading(false)
    })
  }
  useEffect(() => {
    fetch(API)
      .then((response) => response.json())
      .then((data) => {
        setProducts(data.products || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Veri çekme hatası:', err);
        setError('Ürünler yüklenemedi.');
        setLoading(false);
      });
  }, []);

  const filteredProducts = products.filter((product) =>
    product.title.toLowerCase().includes(query.trim().toLowerCase())
  );

  const visibleProducts = filteredProducts.slice(0, visibleCount);

  const handleSearch = () => {
    Keyboard.dismiss();
    setVisibleCount(10);
  };


  const handleQueryChange = (text) => {
    setQuery(text);
    setVisibleCount(10);
  };

  const handleLoadMore = () => {
    if (visibleCount < filteredProducts.length) {
      setVisibleCount((prevCount) => prevCount + 10);
    }
  };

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

      {/* Kayit sayini gosteriyor */}
      {!loading && !error && (
        <Text style={styles.countText}>{filteredProducts.length} kayıt</Text>
      )}
      
      <FlatList
        data={visibleProducts}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={()=><View style={styles.seperator}></View>}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('Details',{item})}>
            <Image source={{ uri: item.thumbnail }} style={styles.thumbnail} />
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardMeta}>
                {item.category} • {item.price}
              </Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          !loading ? <Text style={styles.emptyText}>Sonuç bulunamadı</Text> : null
        }
        
  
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

//DESCRIPTION KISMI 
function DetailsScreen({ route }) {
  
  const { item } = route.params;

  // Sayfa açıldığında bu ürün daha önce kaydedilmiş mi kontrol et
  const[isSaved, setIsSaved] = useState(false);
  useEffect(()=>{
    checkIfSaved();
  },[]);

  const checkIfSaved = async () => {  // Kaydedilen ürünleri AsyncStorage'dan oku ve kontrol et
  try {
    const savedProductsJson = await AsyncStorage.getItem('@saved_products');
    const savedProducts = savedProductsJson ? JSON.parse(savedProductsJson) : [];
    const exists = savedProducts.some((p) => p.id === item?.id);
    setIsSaved(exists);
  } catch (error) {
    console.error('Kontrol hatası:', error);
  }
};

  // Kaydetme veya kaydı kaldırma işlemi yapan fonksiyon
  const toggleSave=async () => {
  try {
    const savedProductsJson=await AsyncStorage.getItem('@saved_products');
    let saveProducts = savedProductsJson ? JSON.parse(savedProductsJson) : [];
    if(isSaved){
      // Ürün kaydedilmişse, kaydı kaldır
      saveProducts = saveProducts.filter((p) => p.id !== item.id);
      setIsSaved(false);
    }else{
      // Ürün kaydedilmemişse, kaydet
      saveProducts.push(item);
      setIsSaved(true);
    }
    await AsyncStorage.setItem('@saved_products', JSON.stringify(saveProducts));
  } catch (error) {
    console.error('Kayıt etme hatası:', error);
  }
  }
  const discountedPrice = item.price * (1 - item.discountPercentage / 100);

  return (
    <View style={styles.container}>
      {/* //Stok miktari 10 kucukse */}
      {item.stock <10 && (
      <View style={styles.stockBadge}>
        <Text style={styles.stockBadgeText}>Son {item.stock} ürün!</Text>
      </View>
      )}
      <Image source={{ uri: item.thumbnail }} style={styles.thumbnail} />
      <Text style={styles.cardTitle}>{item.title}</Text>
      <Text style={styles.cardMeta}>{item.description}</Text>

         {/* indirimli fiyat ve eski fiyatı yan yana göstermek için bir View ekledim */}
      <View style={styles.priceRow}>
      <Text style={styles.oldPrice}>${item.price.toFixed(2)}</Text>
      <Text style={styles.newPrice}>${discountedPrice.toFixed(2)}</Text>
      <Text style={styles.discountTag}>%{item.discountPercentage} İndirim</Text>
      </View>

      <Text style={styles.cardMeta}>Marka: {item.tags}</Text>
      <Text style={styles.cardMeta}>Stock: {item.stock}</Text>
      
{item.reviews && item.reviews.length > 0 ? (
    item.reviews.map((review, index) => (
      <View key={index} style={{ marginVertical: 4 }}>
        <Text style={styles.cardMeta}>
          ⭐ {review.rating} - {review.reviewerName}: {review.comment}
        </Text>
      </View>
    ))
  ) : (
    <Text style={styles.cardMeta}>Henüz yorum yapılmamış.</Text>
  )} 
      {/* Kaydetme butonu */}
     <TouchableOpacity 
        style={[styles.saveButton, { backgroundColor: isSaved ? '#dc2626' : '#2563eb' }]} 
        onPress={toggleSave}
    >
        <Text style={styles.buttonText}>
          {isSaved ? 'Favorilerden Çıkar' : 'Kaydedilenlere Ekle'}
        </Text> 
      </TouchableOpacity>


      </View>
  );
}

function MainTab() { //NavigationBottomTabNavigator kullanmak için bir fonksiyon oluşturdum
 return(
  <Tab.Navigator
  screenOptions={({route})=>({
      tabBarIcon:({focused,color,size})=>{
        let iconName;
        if(route.name==='Liste'){
          iconName=focused?'home':'home-outline';
        }
        else if (route.name==='Saved'){
          iconName=focused?'bookmark':'bookmark-outline';
        }
        return <Ionicons name={iconName} size={size} color={color}/>;
      },
      tabBarActiveTintColor:'tomato',
      tabBarInactiveTintColor:'gray',
    })}
  >
    <Tab.Screen name="Liste" component={HomeScreen} options={{ title: 'Liste' }} />
    <Tab.Screen name="Saved" component={kayedilenler} options={{ title: 'Kaydedilenler' }} />
  </Tab.Navigator>
 )
}

function kayedilenler({navigation}) {

  const [savedList, setSavedList] = useState([]);



  // Sekme her odaklandığında kayıtlı ürünleri telefondan oku
  useEffect(()=>{
    const unsubscribe = navigation.addListener('focus',()=>{
      loadSavedProducts();
    });
    return unsubscribe;
  },[navigation]);

  const loadSavedProducts = async () => {
 try {
  const savedProductsJSON = await AsyncStorage.getItem('@saved_products');
  if(savedProductsJSON){
  setSavedList(JSON.parse(savedProductsJSON));
  }
  else{
    setSavedList([]);
  }
 } catch (error) {
  console.error('Kayıtları okuma hatası:', error);
 }
  }
  return (
    <View style={styles.container}>
      <Text style={[styles.cardTitle, { marginBottom: 10, fontSize: 18 }]}>Kaydedilen Ürünler</Text>
      
      <FlatList
        data={savedList}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            //Dokununca details kismina gidiyor 
            onPress={() => navigation.navigate('Details', { item })}> 
            <Image source={{ uri: item.thumbnail }} style={styles.thumbnail} />
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardMeta}>${item.price}</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Henüz kaydedilmiş ürün yok.</Text>
          
        }
      />
    </View>
  );
}


export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home" component={MainTab} options={{ headerShown: false }} />
        <Stack.Screen name="Details" component={DetailsScreen} options={({ route }) => ({
    title: route.params.item.title || 'Detay',
  })}></Stack.Screen>
      </Stack.Navigator>
      
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  seperator:{
  
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 6,//yukarı ve aşağı boşluk ekledim
  },
  oldPrice: {
  fontSize: 16,
  color: '#94a3b8',
  textDecorationLine: 'line-through',
  textDecorationColor: 'red',
  },
  newPrice: {
  fontSize: 18,
  fontWeight: 'bold',
  color: '#16a34a',//yesil renk
  },
  stockBadge: {
    backgroundColor: '#fee2e2', // kırmızı renk
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 10,
  },
  stockBadgeText: {
    color: '#dc2626',
    fontWeight: 'bold',
    fontSize: 14,
  },

  container: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 20,
    paddingHorizontal: 16,
    backgroundColor: '#f8fafc',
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
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
  },
  loadMoreBtn: {
    marginTop: 8,
    backgroundColor: 'blue',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  loadMoreText: {
    color: 'white',
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 60,
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    gap: 10,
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
    fontWeight: '500',
    color: '#334155',
    marginBottom: 8,
  },
  saveButton: {
    marginTop: 20,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
});
