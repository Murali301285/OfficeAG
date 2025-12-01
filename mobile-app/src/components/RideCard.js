import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, STATUS_COLORS } from '../utils/constants';
import { formatDateTime, formatPhoneNumber } from '../utils/helpers';

const RideCard = ({ ride, vehicleName, onPress }) => {
    const statusColor = STATUS_COLORS[ride.status] || COLORS.gray[500];

    return (
        <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Ionicons name="car-sport" size={20} color={COLORS.primary} />
                    <Text style={styles.rideId}>{ride.id}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: statusColor + '15' }]}>
                    <Text style={[styles.statusText, { color: statusColor }]}>{ride.status}</Text>
                </View>
            </View>

            {/* Customer Info */}
            <View style={styles.infoRow}>
                <Ionicons name="person-outline" size={16} color={COLORS.gray[500]} />
                <Text style={styles.infoText}>{ride.customerName}</Text>
            </View>

            <View style={styles.infoRow}>
                <Ionicons name="call-outline" size={16} color={COLORS.gray[500]} />
                <Text style={styles.infoText}>{formatPhoneNumber(ride.phoneNumber)}</Text>
            </View>

            <View style={styles.infoRow}>
                <Ionicons name="car-outline" size={16} color={COLORS.gray[500]} />
                <Text style={styles.infoText}>{vehicleName}</Text>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
                <View style={styles.footerItem}>
                    <Ionicons name="time-outline" size={14} color={COLORS.gray[400]} />
                    <Text style={styles.footerText}>{formatDateTime(ride.startTime)}</Text>
                </View>
                {ride.duration && (
                    <View style={styles.footerItem}>
                        <Ionicons name="hourglass-outline" size={14} color={COLORS.gray[400]} />
                        <Text style={styles.footerText}>{ride.duration} min</Text>
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: COLORS.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.gray[100],
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    rideId: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.gray[900],
        fontFamily: 'monospace',
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    infoText: {
        fontSize: 14,
        color: COLORS.gray[700],
        flex: 1,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 8,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: COLORS.gray[100],
    },
    footerItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    footerText: {
        fontSize: 12,
        color: COLORS.gray[500],
    },
});

export default RideCard;
