import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import api from '../../api/axios'; // Pastikan path import benar

export default function ProfileScreen() {
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Tembak API bawaan Laravel Sanctum buat ngambil data user yang lagi login
    const fetchUser = async () => {
      try {
        const response = await api.get('/user');
        setUserData(response.data);
      } catch (error) {
        console.log('Gagal ambil data user:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const handleLogout = async () => {
    // Kasih konfirmasi dulu biar pro
    Alert.alert('Konfirmasi', 'Yakin mau keluar dari akun ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.post('/logout');
          } catch (error) {
            console.log('Error saat logout:', error);
          } finally {
            await AsyncStorage.removeItem('userToken');
            router.replace('/login');
          }
        }
      }
    ]);
  };

  // Komponen buat bikin list menu (biar kodingan gak kepanjangan)
  const renderMenuItem = (icon: string, title: string) => (
    <TouchableOpacity style={styles.menuItem} onPress={() => Alert.alert('Info', 'Fitur ini segera hadir!')}>
      <View style={styles.menuLeft}>
        <View style={styles.iconBox}>
          <FontAwesome name={icon as any} size={18} color="#ee4d2d" />
        </View>
        <Text style={styles.menuText}>{title}</Text>
      </View>
      <FontAwesome name="angle-right" size={20} color="#3f3f46" />
    </TouchableOpacity>
  );

  return (
    <ScrollView 
      style={styles.container} 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 100 }} // Biar gak ketutup floating menu
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile Saya</Text>
      </View>

      {/* Kartu Info User */}
      <View style={styles.profileCard}>
        {loading ? (
          <ActivityIndicator color="#ee4d2d" size="large" />
        ) : (
          <View style={styles.profileInfo}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {userData?.name ? userData.name.charAt(0).toUpperCase() : 'U'}
              </Text>
            </View>
            <View style={styles.textInfo}>
              <Text style={styles.userName}>{userData?.name || 'Aoddi Pembeli'}</Text>
              <Text style={styles.userEmail}>{userData?.email || 'pembeli@toko.com'}</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Member Shippei</Text>
              </View>
            </View>
          </View>
        )}
      </View>

      {/* Daftar Menu */}
      <View style={styles.menuContainer}>
        <Text style={styles.sectionTitle}>Akun Saya</Text>
        {renderMenuItem('user-o', 'Edit Profile')}
        {renderMenuItem('map-marker', 'Alamat Pengiriman')}
        {renderMenuItem('bell-o', 'Notifikasi')}

        <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Pusat Bantuan</Text>
        {renderMenuItem('question-circle-o', 'FAQ & Bantuan')}
        {renderMenuItem('shield', 'Kebijakan Privasi')}
      </View>

      {/* Tombol Logout */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <FontAwesome name="sign-out" size={20} color="#ef4444" />
        <Text style={styles.logoutText}>Logout Keluar</Text>
      </TouchableOpacity>

      <Text style={styles.versionText}>Shippei App v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090b',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: '#1e1e1e',
    borderBottomWidth: 1,
    borderColor: '#2d2d2d',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#fff',
  },
  profileCard: {
    backgroundColor: '#18181b',
    margin: 20,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#27272a',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#ee4d2d',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
  },
  textInfo: {
    flex: 1,
  },
  userName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  userEmail: {
    color: '#a1a1aa',
    fontSize: 14,
    marginBottom: 8,
  },
  badge: {
    backgroundColor: 'rgba(238, 77, 45, 0.1)',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ee4d2d',
  },
  badgeText: {
    color: '#ee4d2d',
    fontSize: 10,
    fontWeight: 'bold',
  },
  menuContainer: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionTitle: {
    color: '#71717a',
    fontSize: 13,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
    marginLeft: 5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#18181b',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#27272a',
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 32,
    alignItems: 'center',
  },
  menuText: {
    color: '#e4e4e7',
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 10,
  },
  logoutButton: {
    flexDirection: 'row',
    backgroundColor: '#18181b',
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  logoutText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  versionText: {
    textAlign: 'center',
    color: '#52525b',
    fontSize: 12,
    marginTop: 30,
    marginBottom: 20,
  },
});