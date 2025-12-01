import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    StatusBar as RNStatusBar,
    Alert,
} from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../services/firebase';
import { COLORS } from '../utils/constants';
import { Ionicons } from '@expo/vector-icons';
import AnalyticsView from '../components/AnalyticsView';
import OperationsView from '../components/OperationsView';

const DashboardScreen = ({ user }) => {
    const [activeTab, setActiveTab] = useState('analytics'); // 'analytics' or 'operations'

    const handleLogout = async () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await signOut(auth);
                        } catch (error) {
                            console.error('Logout error:', error);
                            Alert.alert('Error', 'Failed to logout. Please try again.');
                        }
                    },
                },
            ]
        );
    };

    const handleStartNewRide = () => {
        Alert.alert('Start New Ride', 'This feature is coming soon!');
        // TODO: Navigate to Start Ride screen
    };

    const handleViewRide = (ride) => {
        Alert.alert('View Ride', `Viewing ride: ${ride.id}\n\nThis feature is coming soon!`);
        // TODO: Navigate to Ride Details screen
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <View style={styles.logoCircle}>
                        <Ionicons name="car-sport" size={24} color={COLORS.white} />
                    </View>
                    <View>
                        <Text style={styles.greeting}>Welcome back,</Text>
                        <Text style={styles.userName}>{user.name}</Text>
                    </View>
                </View>
                <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                    <Ionicons name="log-out-outline" size={24} color={COLORS.danger} />
                </TouchableOpacity>
            </View>

            {/* Segmented Control */}
            <View style={styles.segmentedControl}>
                <TouchableOpacity
                    style={[
                        styles.segmentButton,
                        activeTab === 'analytics' && styles.segmentButtonActive,
                    ]}
                    onPress={() => setActiveTab('analytics')}
                >
                    <Ionicons
                        name="stats-chart"
                        size={20}
                        color={activeTab === 'analytics' ? COLORS.white : COLORS.gray[600]}
                    />
                    <Text
                        style={[
                            styles.segmentText,
                            activeTab === 'analytics' && styles.segmentTextActive,
                        ]}
                    >
                        Analytics
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.segmentButton,
                        activeTab === 'operations' && styles.segmentButtonActive,
                    ]}
                    onPress={() => setActiveTab('operations')}
                >
                    <Ionicons
                        name="car-sport"
                        size={20}
                        color={activeTab === 'operations' ? COLORS.white : COLORS.gray[600]}
                    />
                    <Text
                        style={[
                            styles.segmentText,
                            activeTab === 'operations' && styles.segmentTextActive,
                        ]}
                    >
                        Operations
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Content */}
            <View style={styles.content}>
                {activeTab === 'analytics' ? (
                    <AnalyticsView user={user} />
                ) : (
                    <OperationsView
                        user={user}
                        onStartNewRide={handleStartNewRide}
                        onViewRide={handleViewRide}
                    />
                )}
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.gray[50],
        paddingTop: RNStatusBar.currentHeight || 0,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.gray[200],
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    logoCircle: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    greeting: {
        fontSize: 12,
        color: COLORS.gray[600],
    },
    userName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.gray[900],
        marginTop: 2,
    },
    logoutButton: {
        padding: 8,
    },
    segmentedControl: {
        flexDirection: 'row',
        backgroundColor: COLORS.white,
        margin: 16,
        borderRadius: 12,
        padding: 4,
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    segmentButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 8,
        gap: 8,
    },
    segmentButtonActive: {
        backgroundColor: COLORS.primary,
    },
    segmentText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.gray[600],
    },
    segmentTextActive: {
        color: COLORS.white,
    },
    content: {
        flex: 1,
    },
});

export default DashboardScreen;
