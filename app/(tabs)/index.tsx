import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, RefreshControl, StyleSheet, Text, TouchableOpacity, View, TextInput, Dimensions } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import api from '../../api/axios';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const IMAGE_BASE_URL = 'http://192.168.1.13:8000/';

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data.data);
    } catch (error) {
      console.log('Error fetch produk:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProducts();
  };

  // HEADER ATAS ALA SHOPEE (Search, Cart, Chat)
  const renderHeaderBar = () => (
    <View style={styles.header}>
      <View style={styles.searchContainer}>
        <FontAwesome name="search" size={16} color="#888" style={styles.searchIcon} />
        <TextInput 
          style={styles.searchInput}
          placeholder="Cari di Shippei..."
          placeholderTextColor="#888"
        />
        <FontAwesome name="camera" size={16} color="#888" style={styles.cameraIcon} />
      </View>
      <TouchableOpacity style={styles.iconButton}>
        <FontAwesome name="shopping-cart" size={24} color="#fff" />
        <View style={styles.badge}><Text style={styles.badgeText}>2</Text></View>
      </TouchableOpacity>
      <TouchableOpacity style={styles.iconButton}>
        <FontAwesome name="comments-o" size={24} color="#fff" />
        <View style={styles.badge}><Text style={styles.badgeText}>9+</Text></View>
      </TouchableOpacity>
    </View>
  );

  // BAGIAN BANNER & MENU (Digabung di ListHeaderComponent)
  const renderListHeader = () => (
    <View style={styles.listHeaderContainer}>
      {/* Banner Promo Bohongan */}
      <View style={styles.bannerContainer}>
        <View style={styles.bannerDummy}>
          <Text style={styles.bannerText}>PROMO SPESIAL SHIPPEI 11.11</Text>
          <Text style={styles.bannerSub}>Diskon s/d 90% + Gratis Ongkir</Text>
        </View>
      </View>

      {/* Menu Quick Actions (Gratis Ongkir, dll) */}
      <View style={styles.quickMenuContainer}>
        {[
          { icon: 'truck', name: 'Gratis\nOngkir', color: '#10b981' },
          { icon: 'ticket', name: 'Voucher\nDiskon', color: '#f59e0b' },
          { icon: 'diamond', name: 'Shippei\nMall', color: '#ef4444' },
          { icon: 'mobile', name: 'Pulsa &\nTagihan', color: '#3b82f6' },
        ].map((menu, index) => (
          <TouchableOpacity key={index} style={styles.quickMenuItem}>
            <View style={[styles.quickMenuIcon, { borderColor: menu.color }]}>
              <FontAwesome name={menu.icon as any} size={20} color={menu.color} />
            </View>
            <Text style={styles.quickMenuText}>{menu.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Judul Seksi Rekomendasi */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>REKOMENDASI</Text>
      </View>
    </View>
  );

  // KARTU PRODUK ALA SHOPEE (Lebih rapi & flat)
  const renderItem = ({ item }: any) => (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => router.push(`/detail?id=${item.id}`)}
      activeOpacity={0.9}
    >
      <View style={styles.imageContainer}>
        {item.gambar ? (
          <Image source={{ uri: `${IMAGE_BASE_URL}${item.gambar}` }} style={styles.image} />
        ) : (
          <View style={styles.noImage}><Text style={styles.noImageText}>No Image</Text></View>
        )}
        {item.stok <= 0 && (
          <View style={styles.outOfStockBadge}>
            <Text style={styles.outOfStockText}>HABIS</Text>
          </View>
        )}
        {/* Label Mall / Star Seller */}
        <View style={styles.mallBadge}>
          <Text style={styles.mallBadgeText}>Mall</Text>
        </View>
      </View>
      
      <View style={styles.cardContent}>
        <Text style={styles.productName} numberOfLines={2}>{item.nama_barang}</Text>
        
        {/* Label Flash Sale / COD */}
        <View style={styles.tagsContainer}>
          {item.jenis_pembayaran === 'COD' && (
            <View style={styles.codTag}><Text style={styles.codText}>Bisa COD</Text></View>
          )}
        </View>

        <View style={styles.priceRow}>
          <Text style={styles.currencyText}>Rp</Text>
          <Text style={styles.productPrice}>
            {item.harga.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}
          </Text>
        </View>
        
        <View style={styles.cardFooter}>
          <Text style={styles.locationText}>Kota Bogor</Text>
          <Text style={styles.soldText}>{item.stok} Terjual</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {renderHeaderBar()}

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#ee4d2d" />
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          numColumns={2} 
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={renderListHeader} // Naruh Banner & Menu di sini
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#ee4d2d" />
          }
          ListEmptyComponent={
            <View style={styles.centerBox}>
              <Text style={styles.emptyText}>Yah, belum ada produk nih.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

// STYLING SHOPEE CLONE (Versi Dark Mode)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090b',
  },
  // --- HEADER SEARCH ---
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 10,
    paddingHorizontal: 15,
    backgroundColor: '#ee4d2d', // Oranye Shopee / Shippei
    zIndex: 10,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 4,
    height: 38,
    paddingHorizontal: 10,
    marginRight: 15,
  },
  searchIcon: { marginRight: 8 },
  cameraIcon: { marginLeft: 8 },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#000',
  },
  iconButton: {
    marginLeft: 10,
    position: 'relative',
    padding: 5,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: -2,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ee4d2d',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#ee4d2d',
    fontSize: 10,
    fontWeight: 'bold',
  },

  // --- LIST HEADER (Banner & Menu) ---
  listHeaderContainer: {
    backgroundColor: '#09090b',
  },
  bannerContainer: {
    padding: 10,
    backgroundColor: '#18181b',
  },
  bannerDummy: {
    width: '100%',
    height: 120,
    backgroundColor: 'url(#ee4d2d)', 
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ee4d2d',
    borderStyle: 'dashed',
  },
  bannerText: { color: '#ee4d2d', fontSize: 20, fontWeight: '900' },
  bannerSub: { color: '#fff', fontSize: 12, marginTop: 5 },
  quickMenuContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    backgroundColor: '#18181b',
    marginBottom: 10,
  },
  quickMenuItem: {
    alignItems: 'center',
    width: '22%',
  },
  quickMenuIcon: {
    width: 45,
    height: 45,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#27272a',
    marginBottom: 8,
  },
  quickMenuText: {
    color: '#e4e4e7',
    fontSize: 10,
    textAlign: 'center',
    lineHeight: 14,
  },
  sectionHeader: {
    backgroundColor: '#18181b',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ee4d2d',
  },
  sectionTitle: {
    color: '#ee4d2d',
    fontSize: 15,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  // --- PRODUCT GRID ---
  listContainer: {
    paddingBottom: 80, // Biar gak ketutup tab bar melayang
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginTop: 8,
  },
  card: {
    width: width / 2 - 12,
    backgroundColor: '#18181b',
    borderRadius: 4, // Shopee card rada kotak
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#27272a',
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1, // Bikin gambar kotak sempurna 1:1
    backgroundColor: '#2a2a2a',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  noImage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noImageText: { color: '#555', fontSize: 12 },
  mallBadge: {
    position: 'absolute',
    top: 5,
    left: -5,
    backgroundColor: '#d0011b',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
  },
  mallBadgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  outOfStockBadge: {
    position: 'absolute',
    top: '40%',
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#fff',
  },
  outOfStockText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  cardContent: {
    padding: 8,
  },
  productName: {
    color: '#e4e4e7',
    fontSize: 12,
    lineHeight: 16,
    height: 32, // Bikin tinggi konsisten buat 2 baris
    marginBottom: 4,
  },
  tagsContainer: {
    flexDirection: 'row',
    marginBottom: 6,
    height: 16,
  },
  codTag: {
    borderWidth: 0.5,
    borderColor: '#10b981',
    paddingHorizontal: 4,
    borderRadius: 2,
  },
  codText: { color: '#10b981', fontSize: 9 },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  currencyText: { color: '#ee4d2d', fontSize: 10, marginTop: 2, marginRight: 2 },
  productPrice: {
    color: '#ee4d2d',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationText: { color: '#71717a', fontSize: 10 },
  soldText: { color: '#71717a', fontSize: 10 },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyText: { color: '#666', fontSize: 14 },
});