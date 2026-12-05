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
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Ionicons} from '@expo/vector-icons';

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const API = 'https://dummyjson.com/products/category/groceries';
const Stack = createNativeStackNavigator();
const Tab=createBottomTabNavigator();

function HomeScreen({ navigation }) {
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visibleCount, setVisibleCount] = useState(10);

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

      {!loading && !error && (
        <Text style={styles.countText}>{filteredProducts.length} kayıt</Text>
      )}

      <FlatList
        data={visibleProducts}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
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

function DetailsScreen({ route }) {
  const { item } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.cardTitle}>{item.title}</Text>
      <Text style={styles.cardMeta}>{item.description}</Text>
    </View>
  );
}
function MainTab() {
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

function kayedilenler() {
  return (
    <View style={styles.container}>
      <Text>Kaydedilenler</Text>
    </View>
  );
}


export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home" component={MainTab} options={{ headerShown: false }} />
        <Stack.Screen name="Details" component={DetailsScreen} options={{ title: 'Detay' }} />
      </Stack.Navigator>
      
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 20,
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
});
