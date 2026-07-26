import { useState, useCallback } from "react";
import { FlatList, RefreshControl, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeScreen } from "@/components/ui/SafeScreen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SearchBar } from "@/components/ui/SearchBar";
import { FilterChip } from "@/components/ui/FilterChip";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/StateViews";
import { DoctorCard } from "@/components/features/DoctorCard";
import { useDoctors } from "@/hooks/useDoctors";
import { useTheme } from "@/providers/ThemeProvider";
import { DEPARTMENTS } from "@/constants";

export default function DoctorsScreen() {
  const { colors } = useTheme();
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");

  const {
    data,
    isLoading,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useDoctors({ department: department || undefined, search });

  const doctors = data?.pages.flatMap((p) => p.items) ?? [];

  const renderItem = useCallback(
    ({ item, index }: { item: (typeof doctors)[0]; index: number }) => (
      <DoctorCard
        doctor={item}
        index={index}
        onPress={() => router.push(`/(app)/doctor/${item.id}`)}
      />
    ),
    []
  );

  return (
    <SafeScreen edges={["top"]}>
      <ScreenHeader title="Doctors" subtitle="Find specialists at SRMS IMS" />

      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Search doctors, specialization..."
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
        <FilterChip label="All" active={!department} onPress={() => setDepartment("")} />
        {DEPARTMENTS.map((d) => (
          <FilterChip
            key={d}
            label={d}
            active={department === d}
            onPress={() => setDepartment(d)}
          />
        ))}
      </ScrollView>

      {isLoading ? (
        <ListSkeleton count={5} />
      ) : (
        <FlatList
          data={doctors}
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
              title="No doctors found"
              message="Try a different search or department"
              icon={<Ionicons name="medkit-outline" size={48} color={colors.textSecondary} />}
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
