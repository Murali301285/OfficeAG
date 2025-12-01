import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    RefreshControl,
    ActivityIndicator,
    TouchableOpacity,
    TextInput,
    Modal,
} from 'react-native';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '../services/firebase';
import { COLORS, TEST_DRIVE_STATUS, STATUS_OPTIONS } from '../utils/constants';
import RideCard from '../components/RideCard';
import { Ionicons } from '@expo/vector-icons';

const OperationsView = ({ user, onStartNewRide, onViewRide }) => {
    const [rides, setRides] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('All');
    const [showFilterModal, setShowFilterModal] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);

            // Fetch test drives for this user
            const ridesQuery = query(
                collection(db, 'testDrives'),
                where('userId', '==', user.uid),
                orderBy('createdAt', 'desc')
            );
            const ridesSnapshot = await getDocs(ridesQuery);
            const ridesData = ridesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setRides(ridesData);

            // Fetch vehicles for display
            const vehiclesSnapshot = await getDocs(collection(db, 'vehicles'));
            const vehiclesData = vehiclesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setVehicles(vehiclesData);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchData();
        setRefreshing(false);
    };

    const getVehicleName = (vehicleId) => {
        const vehicle = vehicles.find(v => v.id === vehicleId);
        return vehicle?.modelName || 'Unknown Vehicle';
    };

    const filteredRides = rides.filter(ride => {
        // Status filter
        if (selectedStatus !== 'All' && ride.status !== selectedStatus) {
            return false;
        }

        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            return (
                ride.id.toLowerCase().includes(query) ||
                ride.customerName.toLowerCase().includes(query) ||
                ride.phoneNumber.includes(query)
            );
        }

        return true;
    });

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={styles.loadingText}>Loading rides...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <Ionicons name="search" size={20} color={COLORS.gray[400]} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search by ID, name, or phone..."
                        placeholderTextColor={COLORS.gray[400]}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <Ionicons name="close-circle" size={20} color={COLORS.gray[400]} />
                        </TouchableOpacity>
                    )}
                </View>

                <TouchableOpacity
                    style={styles.filterButton}
                    onPress={() => setShowFilterModal(true)}
                >
                    <Ionicons name="filter" size={20} color={COLORS.white} />
                </TouchableOpacity>
            </View>

            {/* Status Filter Chips */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.filterChips}
                contentContainerStyle={styles.filterChipsContent}
            >
                <TouchableOpacity
                    style={[
                        styles.chip,
                        selectedStatus === 'All' && styles.chipActive,
                    ]}
                    onPress={() => setSelectedStatus('All')}
                >
                    <Text
                        style={[
                            styles.chipText,
                            selectedStatus === 'All' && styles.chipTextActive,
                        ]}
                    >
                        All
                    </Text>
                </TouchableOpacity>

                {STATUS_OPTIONS.map(status => (
                    <TouchableOpacity
                        key={status}
                        style={[
                            styles.chip,
                            selectedStatus === status && styles.chipActive,
                        ]}
                        onPress={() => setSelectedStatus(status)}
                    >
                        <Text
                            style={[
                                styles.chipText,
                                selectedStatus === status && styles.chipTextActive,
                            ]}
                        >
                            {status}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Rides List */}
            <ScrollView
                style={styles.ridesList}
                contentContainerStyle={styles.ridesListContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
                }
            >
                {filteredRides.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Ionicons name="car-sport-outline" size={64} color={COLORS.gray[300]} />
                        <Text style={styles.emptyText}>
                            {searchQuery || selectedStatus !== 'All'
                                ? 'No rides match your filters'
                                : 'No test drives yet'}
                        </Text>
                        <Text style={styles.emptySubtext}>
                            {searchQuery || selectedStatus !== 'All'
                                ? 'Try adjusting your search or filters'
                                : 'Start your first test drive below'}
                        </Text>
                    </View>
                ) : (
                    filteredRides.map(ride => (
                        <RideCard
                            key={ride.id}
                            ride={ride}
                            vehicleName={getVehicleName(ride.vehicleId)}
                            onPress={() => onViewRide(ride)}
                        />
                    ))
                )}
            </ScrollView>

            {/* Start New Ride Button */}
            <TouchableOpacity style={styles.fab} onPress={onStartNewRide}>
                <Ionicons name="add" size={28} color={COLORS.white} />
            </TouchableOpacity>

            {/* Filter Modal */}
            <Modal
                visible={showFilterModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowFilterModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Filter by Status</Text>
                            <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                                <Ionicons name="close" size={24} color={COLORS.gray[600]} />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={styles.modalOption}
                            onPress={() => {
                                setSelectedStatus('All');
                                setShowFilterModal(false);
                            }}
                        >
                            <Text style={styles.modalOptionText}>All Statuses</Text>
                            {selectedStatus === 'All' && (
                                <Ionicons name="checkmark" size={24} color={COLORS.primary} />
                            )}
                        </TouchableOpacity>

                        {STATUS_OPTIONS.map(status => (
                            <TouchableOpacity
                                key={status}
                                style={styles.modalOption}
                                onPress={() => {
                                    setSelectedStatus(status);
                                    setShowFilterModal(false);
                                }}
                            >
                                <Text style={styles.modalOptionText}>{status}</Text>
                                {selectedStatus === status && (
                                    <Ionicons name="checkmark" size={24} color={COLORS.primary} />
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.gray[50],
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
    searchContainer: {
        flexDirection: 'row',
        padding: 16,
        gap: 12,
    },
    searchBar: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 8,
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 1,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: COLORS.gray[900],
    },
    filterButton: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 2,
    },
    filterChips: {
        maxHeight: 50,
    },
    filterChipsContent: {
        paddingHorizontal: 16,
        paddingBottom: 12,
        gap: 8,
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.gray[200],
        marginRight: 8,
    },
    chipActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    chipText: {
        fontSize: 14,
        fontWeight: '500',
        color: COLORS.gray[700],
    },
    chipTextActive: {
        color: COLORS.white,
    },
    ridesList: {
        flex: 1,
    },
    ridesListContent: {
        padding: 16,
        paddingBottom: 80,
    },
    emptyState: {
        alignItems: 'center',
        padding: 48,
        marginTop: 32,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.gray[700],
        marginTop: 16,
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 14,
        color: COLORS.gray[500],
        textAlign: 'center',
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 8,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingBottom: 32,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.gray[200],
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.gray[900],
    },
    modalOption: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.gray[100],
    },
    modalOptionText: {
        fontSize: 16,
        color: COLORS.gray[700],
    },
});

export default OperationsView;
