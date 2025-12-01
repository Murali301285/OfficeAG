import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    RefreshControl,
    ActivityIndicator,
} from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../services/firebase';
import { COLORS, TEST_DRIVE_STATUS } from '../utils/constants';
import StatCard from '../components/StatCard';

const AnalyticsView = ({ user }) => {
    const [stats, setStats] = useState({
        total: 0,
        inProgress: 0,
        completed: 0,
        booked: 0,
    });
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            setLoading(true);

            // Fetch test drives for this user
            const q = query(
                collection(db, 'testDrives'),
                where('userId', '==', user.uid)
            );
            const snapshot = await getDocs(q);
            const drives = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            // Calculate stats
            const total = drives.length;
            const inProgress = drives.filter(d => d.status === TEST_DRIVE_STATUS.IN_PROGRESS).length;
            const completed = drives.filter(d => d.status === TEST_DRIVE_STATUS.COMPLETED).length;
            const booked = drives.filter(d => d.status === TEST_DRIVE_STATUS.BOOKED).length;

            setStats({ total, inProgress, completed, booked });
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchStats();
        setRefreshing(false);
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={styles.loadingText}>Loading analytics...</Text>
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
            }
        >
            <Text style={styles.sectionTitle}>Your Performance</Text>

            <StatCard
                icon="car-sport"
                title="Total Test Drives"
                value={stats.total}
                color={COLORS.primary}
            />

            <StatCard
                icon="time"
                title="In Progress"
                value={stats.inProgress}
                color={COLORS.warning}
            />

            <StatCard
                icon="checkmark-circle"
                title="Completed"
                value={stats.completed}
                color={COLORS.success}
            />

            <StatCard
                icon="trophy"
                title="Booked"
                value={stats.booked}
                color="#059669"
            />

            {stats.total === 0 && (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyText}>No test drives yet</Text>
                    <Text style={styles.emptySubtext}>
                        Start your first test drive from the Operations tab
                    </Text>
                </View>
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.gray[50],
    },
    content: {
        padding: 16,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.gray[50],
    },
    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: COLORS.gray[600],
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.gray[900],
        marginBottom: 16,
    },
    emptyState: {
        alignItems: 'center',
        padding: 32,
        marginTop: 32,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.gray[700],
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 14,
        color: COLORS.gray[500],
        textAlign: 'center',
    },
});

export default AnalyticsView;
