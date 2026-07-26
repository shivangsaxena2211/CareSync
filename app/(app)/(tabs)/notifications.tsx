import { useCallback } from "react";
import { FlatList, RefreshControl, TouchableOpacity, View } from "react-native";
import { SafeScreen } from "@/components/ui/SafeScreen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Text } from "@/components/ui/Text";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/StateViews";
import { NotificationItem } from "@/components/features/NotificationItem";
import {
  useNotifications,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
} from "@/hooks/useNotifications";
import { useTheme } from "@/providers/ThemeProvider";
import { Ionicons } from "@expo/vector-icons";

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const {
    data,
    isLoading,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useNotifications();

  const notifications = data?.pages.flatMap((p) => p.items) ?? [];

  const handlePress = useCallback(
    (id: string, read: boolean) => {
      if (!read) markRead.mutate(id);
    },
    [markRead]
  );

  const renderItem = useCallback(
    ({ item, index }: { item: (typeof notifications)[0]; index: number }) => (
      <NotificationItem
        notification={item}
        index={index}
        onPress={() => handlePress(item.id, item.read)}
      />
    ),
    [handlePress]
  );

  return (
    <SafeScreen edges={["top"]}>
      <ScreenHeader
        title="Notifications"
        subtitle="Appointment alerts & updates"
        rightAction={
          notifications.some((n) => !n.read) ? (
            <TouchableOpacity onPress={() => markAllRead.mutate()}>
              <Text variant="label-sm" className="text-primary-600">
                Mark all read
              </Text>
            </TouchableOpacity>
          ) : undefined
        }
      />

      {isLoading ? (
        <ListSkeleton count={5} />
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />
          }
          onEndReached={() => hasNextPage && fetchNextPage()}
          onEndReachedThreshold={0.3}
          ListEmptyComponent={
            <EmptyState
              title="All caught up"
              message="No notifications yet"
              icon={<Ionicons name="notifications-off-outline" size={48} color={colors.textSecondary} />}
            />
          }
          ListFooterComponent={
            isFetchingNextPage ? <ListSkeleton count={1} /> : <View className="h-8" />
          }
          contentContainerStyle={{ flexGrow: 1 }}
        />
      )}
    </SafeScreen>
  );
}
