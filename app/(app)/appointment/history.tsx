import { useCallback } from "react";
import { FlatList, RefreshControl, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeScreen } from "@/components/ui/SafeScreen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/StateViews";
import { AppointmentCard } from "@/components/features/AppointmentCard";
import { useAppointments } from "@/hooks/useAppointments";
import { useTheme } from "@/providers/ThemeProvider";

export default function AppointmentHistoryScreen() {
  const { colors } = useTheme();

  const {
    data,
    isLoading,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useAppointments({ status: "completed" });

  const appointments = data?.pages.flatMap((p) => p.items) ?? [];

  const renderItem = useCallback(
    ({ item, index }: { item: (typeof appointments)[0]; index: number }) => (
      <AppointmentCard
        appointment={item}
        index={index}
        onPress={() => router.push(`/(app)/appointment/${item.id}`)}
      />
    ),
    []
  );

  return (
    <SafeScreen edges={["top"]}>
      <ScreenHeader
        title="Appointment History"
        subtitle="Past completed visits"
        showBack
      />

      {isLoading ? (
        <ListSkeleton count={4} />
      ) : (
        <FlatList
          data={appointments}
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
              title="No history yet"
              message="Completed appointments will appear here"
              icon={<Ionicons name="time-outline" size={48} color={colors.textSecondary} />}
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
