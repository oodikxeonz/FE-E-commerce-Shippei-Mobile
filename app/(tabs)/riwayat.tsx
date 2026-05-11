import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import api from '../../api/axios';

interface Transaction {
  id: number;
  created_at: string;
  order_updates?: { status: string }[];
  product?: { nama_barang: string };
  jumlah: number;
  status_pembayaran: string;
  total_harga: number;
}

export default function RiwayatScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRiwayat = async () => {
    try {
      const response = await api.get('/transactions');
      setTransactions(response.data.data);
    } catch (error) {
      console.log('Error fetch riwayat:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRiwayat();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchRiwayat();
  };

  // Nentuin warna badge status
  const getStatusColor = (status: string) => {
    if (status === 'Selesai') return '#10b981'; // Hijau
    if (status === 'Proses') return '#f59e0b'; // Kuning
    return '#3b82f6'; // Biru (Packing/Pengantaran)
  };

  const renderItem = ({ item }: any) => {
    // Ambil status terbaru dari order_updates (kalau ada)
    const latestStatus = item.order_updates?.length > 0 
      ? item.order_updates[item.order_updates.length - 1].status 
      : 'Proses';

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.dateText}>
            {new Date(item.created_at).toLocaleDateString('id-ID', {
              day: 'numeric', month: 'short', year: 'numeric'
            })}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(latestStatus) }]}>
            <Text style={styles.statusText}>{latestStatus}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.productName}>{item.product?.nama_barang || 'Produk Dihapus'}</Text>
        <Text style={styles.detailText}>Jumlah: {item.jumlah} pcs</Text>
        <Text style={styles.detailText}>Pembayaran: {item.status_pembayaran}</Text>

        <View style={styles.divider} />

        <View style={styles.cardFooter}>
          <Text style={styles.totalLabel}>Total Belanja</Text>
          <Text style={styles.totalPrice}>
            Rp {item.total_harga.toLocaleString('id-ID')}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Riwayat Pesanan</Text>
      </View>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#ee4d2d" />
        </View>
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#ee4d2d" />
          }
          ListEmptyComponent={
            <View style={styles.centerBox}>
              <Text style={styles.emptyText}>Belum ada riwayat belanja.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#09090b' },
  header: { paddingTop: 60, paddingBottom: 20, paddingHorizontal: 20, backgroundColor: '#1e1e1e', borderBottomWidth: 1, borderBottomColor: '#2d2d2d' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 100 },
  emptyText: { color: '#666', fontSize: 16 },
  listContainer: { padding: 15 },
  card: { backgroundColor: '#18181b', borderRadius: 12, padding: 15, marginBottom: 15, borderWidth: 1, borderColor: '#27272a' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dateText: { color: '#a1a1aa', fontSize: 13 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  statusText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: '#27272a', marginVertical: 12 },
  productName: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginBottom: 5 },
  detailText: { color: '#a1a1aa', fontSize: 13, marginBottom: 2 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { color: '#a1a1aa', fontSize: 14 },
  totalPrice: { color: '#ee4d2d', fontSize: 16, fontWeight: 'bold' }
});