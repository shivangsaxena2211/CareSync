import { useState, useCallback } from "react";
import {
  FlatList,
  RefreshControl,
  View,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeScreen } from "@/components/ui/SafeScreen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { FilterChip } from "@/components/ui/FilterChip";
import { Button } from "@/components/ui/Button";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/StateViews";
import { AppointmentCard } from "@/components/features/AppointmentCard";
import { useAppointments } from "@/hooks/useAppointments";
import { useTheme } from "@/providers/ThemeProvider";
import { APPOINTMENT_STATUS_FILTERS } from "@/constants";

export default function AppointmentsScreen() {
  const { colors } = useTheme();
  const [statusFilter, setStatusFilter] = useState("");

  const {
    data,
    isLoading,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useAppointments({ status: statusFilter || undefined });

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
        title="Appointments"
        subtitle="Manage your OPD visits"
        rightAction={
          <TouchableOpacity
            onPress={() => router.push("/(app)/appointment/history")}
            style={{ backgroundColor: colors.card, borderColor: colors.border }}
            className="h-10 w-10 items-center justify-center rounded-full border"
          >
            <Ionicons name="time-outline" size={20} color={colors.text} />
          </TouchableOpacity>
        }
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
        {APPOINTMENT_STATUS_FILTERS.map((f) => (
          <FilterChip
            key={f.value}
            label={f.label}
            active={statusFilter === f.value}
            onPress={() => setStatusFilter(f.value)}
          />
        ))}
      </ScrollView>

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
              title="No appointments"
              message="Book your first OPD visit"
              icon={<Ionicons name="calendar-outline" size={48} color={colors.textSecondary} />}
            >
              <Button
                title="Book Appointment"
                onPress={() => router.push("/(app)/appointment/book")}
                className="mt-4"
              />
            </EmptyState>
          }
          ListFooterComponent={
            isFetchingNextPage ? <ListSkeleton count={1} /> : <View className="h-24" />
          }
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 80 }}
        />
      )}

      <View className="absolute bottom-6 left-5 right-5">
        <Button
          title="Book New Appointment"
          onPress={() => router.push("/(app)/appointment/book")}
          leftIcon={<Ionicons name="add" size={20} color="#FFF" />}
        />
      </View>
    </SafeScreen>
  );
}
