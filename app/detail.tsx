import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import api from '../api/axios';

export default function DetailScreen() {
  const { id } = useLocalSearchParams(); 
  
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [jumlah, setJumlah] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState(''); // Dikosongin dulu di awal
  const [isCheckout, setIsCheckout] = useState(false);

  const IMAGE_BASE_URL = 'http://192.168.1.13:8000/'; 

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const response = await api.get(`/products/${id}`);
        const data = response.data.data;
        setProduct(data);
        
        // 👇 SETTING DEFAULT PEMBAYARAN OTOMATIS 👇
        if (data.jenis_pembayaran === 'COD') {
          setPaymentMethod('COD');
        } else {
          setPaymentMethod('Transfer'); // Kalau Transfer atau Keduanya, default-nya Transfer
        }

      } catch (error) {
        console.error(error);
        Alert.alert('Error', 'Gagal memuat detail produk');
        router.back();
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchDetail();
  }, [id]);

  const handleCheckout = async () => {
    if (jumlah > product.stok) {
      Alert.alert('Peringatan', 'Jumlah melebihi stok yang tersedia!');
      return;
    }

    setIsCheckout(true);
    try {
      await api.post('/transactions', {
        product_id: product.id,
        jumlah: jumlah,
        status_pembayaran: paymentMethod
      });

      Alert.alert('Sukses!', 'Pesanan berhasil dibuat. Cek dashboard admin untuk proses selanjutnya.', [
        { text: 'Mantap', onPress: () => router.replace('/(tabs)') }
      ]);
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Terjadi kesalahan saat checkout';
      Alert.alert('Checkout Gagal', msg);
    } finally {
      setIsCheckout(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerBox}>
        <ActivityIndicator size="large" color="#ee4d2d" />
      </View>
    );
  }

  if (!product) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <FontAwesome name="arrow-left" size={20} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detail Produk</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.imageBox}>
          {product.gambar ? (
            <Image source={{ uri: `${IMAGE_BASE_URL}${product.gambar}` }} style={styles.image} />
          ) : (
            <Text style={{color: '#666'}}>Tidak ada gambar</Text>
          )}
        </View>

        <View style={styles.content}>
          <Text style={styles.price}>
            Rp {product.harga.toLocaleString('id-ID')}
          </Text>
          <Text style={styles.title}>{product.nama_barang}</Text>
          
          <View style={styles.divider} />
          
          <Text style={styles.sectionTitle}>Deskripsi Barang</Text>
          <Text style={styles.description}>{product.deskripsi}</Text>

          <View style={styles.divider} />

          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.sectionTitle}>Jumlah Beli</Text>
              <Text style={styles.stockLabel}>Tersedia: {product.stok} pcs</Text>
            </View>
            <View style={styles.counterBox}>
              <TouchableOpacity onPress={() => setJumlah(Math.max(1, jumlah - 1))} style={styles.counterBtn}>
                <Text style={styles.counterText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.counterValue}>{jumlah}</Text>
              <TouchableOpacity onPress={() => setJumlah(Math.min(product.stok, jumlah + 1))} style={styles.counterBtn}>
                <Text style={styles.counterText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Metode Pembayaran</Text>
          <View style={styles.paymentBox}>
            
            {/* 👇 LOGIKA MUNCULIN TOMBOL TRANSFER 👇 */}
            {(product.jenis_pembayaran === 'Transfer' || product.jenis_pembayaran === 'Keduanya') && (
              <TouchableOpacity 
                style={[styles.paymentBtn, paymentMethod === 'Transfer' && styles.paymentActive]}
                onPress={() => setPaymentMethod('Transfer')}
              >
                <Text style={[styles.paymentText, paymentMethod === 'Transfer' && styles.paymentTextActive]}>Transfer</Text>
              </TouchableOpacity>
            )}
            
            {/* 👇 LOGIKA MUNCULIN TOMBOL COD 👇 */}
            {(product.jenis_pembayaran === 'COD' || product.jenis_pembayaran === 'Keduanya') && (
              <TouchableOpacity 
                style={[styles.paymentBtn, paymentMethod === 'COD' && styles.paymentActive]}
                onPress={() => setPaymentMethod('COD')}
              >
                <Text style={[styles.paymentText, paymentMethod === 'COD' && styles.paymentTextActive]}>COD</Text>
              </TouchableOpacity>
            )}

          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity 
          style={[styles.buyButton, product.stok <= 0 && {backgroundColor: '#3f3f46'}]}
          disabled={product.stok <= 0 || isCheckout}
          onPress={handleCheckout}
        >
          {isCheckout ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buyText}>{product.stok > 0 ? 'Beli Sekarang' : 'Stok Habis'}</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#09090b' },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#09090b' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingTop: 50, backgroundColor: '#18181b', borderBottomWidth: 1, borderColor: '#27272a' },
  backButton: { padding: 5 },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginLeft: 15 },
  imageBox: { width: '100%', height: 350, backgroundColor: '#1e1e1e' },
  image: { width: '100%', height: '100%', resizeMode: 'cover' },
  content: { padding: 20 },
  price: { color: '#ee4d2d', fontSize: 32, fontWeight: 'bold', marginBottom: 5 },
  title: { color: '#fff', fontSize: 22, fontWeight: '500', lineHeight: 30 },
  divider: { height: 1, backgroundColor: '#27272a', marginVertical: 20 },
  sectionTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  stockLabel: { color: '#71717a', fontSize: 13, marginTop: 2 },
  description: { color: '#a1a1aa', fontSize: 15, lineHeight: 24, marginTop: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  counterBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#18181b', borderRadius: 8, borderWidth: 1, borderColor: '#27272a' },
  counterBtn: { paddingHorizontal: 18, paddingVertical: 10 },
  counterText: { color: '#fff', fontSize: 20 },
  counterValue: { color: '#fff', fontSize: 16, width: 40, textAlign: 'center', fontWeight: 'bold' },
  paymentBox: { flexDirection: 'row', gap: 12, marginTop: 12, marginBottom: 40 },
  paymentBtn: { flex: 1, paddingVertical: 14, borderWidth: 1, borderColor: '#27272a', borderRadius: 10, alignItems: 'center', backgroundColor: '#18181b' },
  paymentActive: { borderColor: '#ee4d2d', backgroundColor: 'rgba(238, 77, 45, 0.05)' },
  paymentText: { color: '#a1a1aa', fontSize: 15, fontWeight: '600' },
  paymentTextActive: { color: '#ee4d2d' },
  bottomBar: { padding: 20, backgroundColor: '#18181b', borderTopWidth: 1, borderColor: '#27272a' },
  buyButton: { backgroundColor: '#ee4d2d', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  buyText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});