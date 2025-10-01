import { useAuth } from '@/contexts/auth-context';
import { apiClient } from '@/lib/api';
import { router } from 'expo-router';
import {
  Calendar,
  SquareCheck as CheckSquare,
  DollarSign,
  TrendingUp,
  Users,
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface DashboardStats {
  totalClients: number;
  activeBookings: number;
  pendingCommissions: number;
  pendingTasks: number;
  monthlyRevenue: number;
}

export default function HomeScreen() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalClients: 0,
    activeBookings: 0,
    pendingCommissions: 0,
    pendingTasks: 0,
    monthlyRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    if (!user) return;

    try {
      const { data, error } = await apiClient.getDashboardStats();

      if (error) {
        console.error('Error fetching stats:', error);
        return;
      }

      if (data) {
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [user]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Dashboard</Text>
        <Text style={styles.headerSubtitle}>Welcome back!</Text>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.statsGrid}>
          <TouchableOpacity
            style={styles.statCard}
            onPress={() => router.push('/(tabs)/clients')}
          >
            <View
              style={[styles.statIconContainer, { backgroundColor: '#dbeafe' }]}
            >
              <Users size={24} color="#3b82f6" />
            </View>
            <Text style={styles.statValue}>{stats.totalClients}</Text>
            <Text style={styles.statLabel}>Total Clients</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statCard}
            onPress={() => router.push('/(tabs)/bookings')}
          >
            <View
              style={[styles.statIconContainer, { backgroundColor: '#ddd6fe' }]}
            >
              <Calendar size={24} color="#8b5cf6" />
            </View>
            <Text style={styles.statValue}>{stats.activeBookings}</Text>
            <Text style={styles.statLabel}>Active Bookings</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statCard}
            onPress={() => router.push('/(tabs)/commissions')}
          >
            <View
              style={[styles.statIconContainer, { backgroundColor: '#d1fae5' }]}
            >
              <DollarSign size={24} color="#10b981" />
            </View>
            <Text style={styles.statValue}>
              ${stats.pendingCommissions.toFixed(2)}
            </Text>
            <Text style={styles.statLabel}>Pending Commissions</Text>
          </TouchableOpacity>

          <View style={styles.statCard}>
            <View
              style={[styles.statIconContainer, { backgroundColor: '#fed7aa' }]}
            >
              <CheckSquare size={24} color="#f97316" />
            </View>
            <Text style={styles.statValue}>{stats.pendingTasks}</Text>
            <Text style={styles.statLabel}>Pending Tasks</Text>
          </View>
        </View>

        <View style={styles.revenueCard}>
          <View style={styles.revenueHeader}>
            <TrendingUp size={24} color="#10b981" />
            <Text style={styles.revenueTitle}>Monthly Overview</Text>
          </View>
          <Text style={styles.revenueAmount}>
            ${stats.monthlyRevenue.toFixed(2)}
          </Text>
          <Text style={styles.revenueLabel}>Expected Revenue</Text>
        </View>

        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)/clients')}
          >
            <Users size={20} color="#3b82f6" />
            <Text style={styles.actionButtonText}>Add New Client</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)/bookings')}
          >
            <Calendar size={20} color="#3b82f6" />
            <Text style={styles.actionButtonText}>Create Booking</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#ffffff',
    padding: 24,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    width: '48%',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
  },
  revenueCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  revenueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  revenueTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },
  revenueAmount: {
    fontSize: 36,
    fontWeight: '700',
    color: '#10b981',
    marginBottom: 4,
  },
  revenueLabel: {
    fontSize: 14,
    color: '#64748b',
  },
  quickActions: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 12,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },
});
