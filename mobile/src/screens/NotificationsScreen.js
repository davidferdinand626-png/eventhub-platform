import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { colors } from '../theme/colors';
import { getNotifications, markAllNotificationsRead, confirmAttendance } from '../services/api';
import { formatDistanceToNow } from 'date-fns';

const TYPE_ICONS = {
  reminder: '⏰',
  event_update: '📢',
  new_host_event: '✨',
  attendance_prompt: '🎟️',
  follow: '👤',
};

export default function NotificationsScreen({ navigation }) {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: getNotifications,
  });

  const markAllMutation = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => queryClient.invalidateQueries(['notifications']),
  });

  const notifications = data?.notifications || [];
  const unreadCount = data?.unread_count || 0;

  const handleAttendance = async (notification) => {
    try {
      await confirmAttendance(notification.event_id);
      queryClient.invalidateQueries(['notifications']);
    } catch {}
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.heading}>Notifications</Text>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={() => markAllMutation.mutate()}>
            <Text style={styles.markAll}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.lime} size="large" />
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🔔</Text>
              <Text style={styles.emptyText}>No notifications yet</Text>
              <Text style={styles.emptySub}>Reminders, event updates and attendance prompts will show here</Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.notif, !item.read && styles.notifUnread]}
              onPress={() => item.event_id && navigation.navigate('EventDetail', { id: item.event_id })}
              activeOpacity={0.85}
            >
              <View style={styles.notifIcon}>
                <Text style={{ fontSize: 18 }}>{TYPE_ICONS[item.type] || '📬'}</Text>
              </View>
              <View style={styles.notifBody}>
                <Text style={styles.notifTitle}>{item.title}</Text>
                <Text style={styles.notifText} numberOfLines={2}>{item.body}</Text>
                <Text style={styles.notifTime}>
                  {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                </Text>
                {item.type === 'attendance_prompt' && item.event_id && (
                  <View style={styles.promptBtns}>
                    <TouchableOpacity
                      style={styles.promptYes}
                      onPress={() => handleAttendance(item)}
                    >
                      <Text style={styles.promptYesText}>Yes, I was there</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.promptNo}>
                      <Text style={styles.promptNoText}>No</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
              {!item.read && <View style={styles.unreadDot} />}
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 52,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  backBtn: { padding: 4 },
  backIcon: { fontSize: 20, color: colors.textPrimary },
  heading: { flex: 1, fontSize: 17, fontWeight: '700', color: colors.textPrimary },
  markAll: { fontSize: 12, color: colors.lime },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { paddingVertical: 8, paddingBottom: 80 },
  notif: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    position: 'relative',
  },
  notifUnread: { backgroundColor: `${colors.lime}06` },
  notifIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  notifBody: { flex: 1 },
  notifTitle: { fontSize: 13, fontWeight: '700', color: colors.textPrimary, marginBottom: 3 },
  notifText: { fontSize: 12, color: colors.textMuted, lineHeight: 18 },
  notifTime: { fontSize: 10, color: colors.textMuted, marginTop: 4 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.lime, position: 'absolute', top: 18, right: 14 },
  promptBtns: { flexDirection: 'row', gap: 8, marginTop: 10 },
  promptYes: { flex: 1, backgroundColor: colors.lime, borderRadius: 10, paddingVertical: 8, alignItems: 'center' },
  promptYesText: { fontSize: 12, fontWeight: '700', color: colors.bg },
  promptNo: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: colors.border },
  promptNoText: { fontSize: 12, color: colors.textMuted },
  empty: { paddingTop: 80, alignItems: 'center', paddingHorizontal: 32 },
  emptyIcon: { fontSize: 48, marginBottom: 14 },
  emptyText: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 6 },
  emptySub: { fontSize: 13, color: colors.textMuted, textAlign: 'center', lineHeight: 20 },
});
