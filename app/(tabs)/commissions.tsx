import { useAuth } from '@/contexts/auth-context';
import { apiClient, Commission } from '@/lib/api';
import { Calendar, DollarSign, Plus, TrendingUp } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

// Commission interface is now imported from lib/api

export default function CommissionsScreen() {
  const { user } = useAuth();
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [totalPending, setTotalPending] = useState(0);
  const [totalReceived, setTotalReceived] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchCommissions = async () => {
    if (!user) return;

    try {
      const { data, error } = await apiClient.getCommissions();

      if (error) {
        console.error('Error fetching commissions:', error);
        return;
      }

      const commissionsData = data || [];
      setCommissions(commissionsData);

      const pending = commissionsData
        .filter((c) => c.status === 'pending')
        .reduce((sum, c) => sum + Number(c.amount), 0);

      const received = commissionsData
        .filter((c) => c.status === 'received')
        .reduce((sum, c) => sum + Number(c.amount), 0);

      setTotalPending(pending);
      setTotalReceived(received);
    } catch (error) {
      console.error('Error fetching commissions:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCommissions();
  }, [user]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchCommissions();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'received':
        return '#10b981';
      case 'pending':
        return '#f59e0b';
      case 'disputed':
        return '#ef4444';
      default:
        return '#64748b';
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const renderCommission = ({ item }: { item: Commission }) => (
    <TouchableOpacity style={styles.commissionCard}>
      <View style={styles.commissionHeader}>
        <View style={styles.commissionInfo}>
          <Text style={styles.amount}>${Number(item.amount).toFixed(2)}</Text>
          {item.commission_rate > 0 && (
            <Text style={styles.rate}>{item.commission_rate}% commission</Text>
          )}
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) + '20' },
          ]}
        >
          <Text
            style={[styles.statusText, { color: getStatusColor(item.status) }]}
          >
            {item.status}
          </Text>
        </View>
      </View>

      {item.bookings && (
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Booking:</Text>
          <Text style={styles.infoText}>
            {item.bookings.clients?.full_name || 'Unknown'} -{' '}
            {item.bookings.booking_reference}
          </Text>
        </View>
      )}

      {item.expected_date && (
        <View style={styles.infoRow}>
          <Calendar size={16} color="#64748b" />
          <Text style={styles.infoText}>
            Expected: {formatDate(item.expected_date)}
          </Text>
        </View>
      )}

      {item.received_date && (
        <View style={styles.infoRow}>
          <Calendar size={16} color="#10b981" />
          <Text style={[styles.infoText, { color: '#10b981' }]}>
            Received: {formatDate(item.received_date)}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Commissions</Text>
        <Text style={styles.headerSubtitle}>
          {commissions.length} commissions
        </Text>
      </View>

      <View style={styles.summaryContainer}>
        <View style={styles.summaryCard}>
          <View style={styles.summaryIconContainer}>
            <TrendingUp size={24} color="#f59e0b" />
          </View>
          <Text style={styles.summaryAmount}>${totalPending.toFixed(2)}</Text>
          <Text style={styles.summaryLabel}>Pending</Text>
        </View>

        <View style={styles.summaryCard}>
          <View
            style={[
              styles.summaryIconContainer,
              { backgroundColor: '#d1fae5' },
            ]}
          >
            <DollarSign size={24} color="#10b981" />
          </View>
          <Text style={[styles.summaryAmount, { color: '#10b981' }]}>
            ${totalReceived.toFixed(2)}
          </Text>
          <Text style={styles.summaryLabel}>Received</Text>
        </View>
      </View>

      <FlatList
        data={commissions}
        renderItem={renderCommission}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No commissions found</Text>
            <Text style={styles.emptySubtext}>Add your first commission</Text>
          </View>
        }
      />

      <TouchableOpacity style={styles.fab}>
        <Plus size={24} color="#ffffff" />
      </TouchableOpacity>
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
  summaryContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  summaryIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#fed7aa',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  summaryAmount: {
    fontSize: 24,
    fontWeight: '700',
    color: '#f59e0b',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#64748b',
  },
  listContent: {
    padding: 16,
  },
  commissionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  commissionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  commissionInfo: {
    flex: 1,
  },
  amount: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  rate: {
    fontSize: 12,
    color: '#94a3b8',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  infoText: {
    fontSize: 14,
    color: '#64748b',
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#94a3b8',
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3b82f6',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
