import { useState } from "react";
import {
  ScrollView,
  View,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ionicons } from "@expo/vector-icons";
import { SafeScreen } from "@/components/ui/SafeScreen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Text } from "@/components/ui/Text";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { FilterChip } from "@/components/ui/FilterChip";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { FollowUpTimeline } from "@/components/features/FollowUpTimeline";
import {
  useFollowUps,
  useCreateFollowUp,
  useUpdateFollowUp,
} from "@/hooks/useFollowUps";
import { useAppointments } from "@/hooks/useAppointments";
import { useTheme } from "@/providers/ThemeProvider";
import { followUpSchema, FollowUpFormData } from "@/utils/validators";
import { getApiErrorMessage } from "@/utils/apiErrors";

export default function FollowUpsScreen() {
  const { appointmentId } = useLocalSearchParams<{ appointmentId?: string }>();
  const { colors } = useTheme();
  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");
  const [showForm, setShowForm] = useState(!!appointmentId);

  const completedFilter =
    filter === "pending" ? false : filter === "completed" ? true : undefined;

  const { data, isLoading, refetch, isRefetching } = useFollowUps({
    completed: completedFilter,
  });

  const { data: apptData } = useAppointments();
  const createFollowUp = useCreateFollowUp();
  const updateFollowUp = useUpdateFollowUp();

  const followUps = data?.pages.flatMap((p) => p.items) ?? [];
  const appointments = apptData?.pages.flatMap((p) => p.items) ?? [];

  const { control, handleSubmit, formState: { errors } } =
    useForm<FollowUpFormData>({
      resolver: zodResolver(followUpSchema),
      defaultValues: {
        appointment_id: appointmentId ?? "",
        next_visit: "",
        notes: "",
        completed: false,
      },
    });

  const onSubmit = async (formData: FollowUpFormData) => {
    try {
      await createFollowUp.mutateAsync(formData);
      Alert.alert("Created", "Follow-up scheduled");
      setShowForm(false);
      refetch();
    } catch (e) {
      Alert.alert("Error", getApiErrorMessage(e));
    }
  };

  const toggleComplete = async (id: string, completed: boolean) => {
    await updateFollowUp.mutateAsync({ id, completed: !completed });
    refetch();
  };

  return (
    <SafeScreen edges={["top"]}>
      <ScreenHeader
        title="Follow-up Tracker"
        subtitle="Track your next visits"
        showBack
        rightAction={
          <TouchableOpacity onPress={() => setShowForm(!showForm)}>
            <Ionicons name={showForm ? "close" : "add"} size={24} color={colors.primary} />
          </TouchableOpacity>
        }
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="mb-4"
      >
        {(["all", "pending", "completed"] as const).map((f) => (
          <FilterChip
            key={f}
            label={f.charAt(0).toUpperCase() + f.slice(1)}
            active={filter === f}
            onPress={() => setFilter(f)}
          />
        ))}
      </ScrollView>

      {showForm && (
        <View
          style={{ backgroundColor: colors.card, borderColor: colors.border }}
          className="mb-4 rounded-2xl border p-4"
        >
          <Text variant="heading-sm" className="mb-3">New Follow-up</Text>

          <Text variant="label-md" className="mb-2">Linked Appointment</Text>
          <ScrollView horizontal className="mb-3">
            {appointments.slice(0, 5).map((a) => (
              <Controller
                key={a.id}
                control={control}
                name="appointment_id"
                render={({ field: { onChange, value } }) => (
                  <TouchableOpacity
                    onPress={() => onChange(a.id)}
                    style={{
                      backgroundColor: value === a.id ? colors.primaryLight : colors.bg,
                      borderColor: value === a.id ? colors.primary : colors.border,
                      marginRight: 8,
                      padding: 10,
                      borderRadius: 10,
                      borderWidth: 1,
                    }}
                  >
                    <Text variant="label-sm" numberOfLines={1}>
                      {a.doctor?.name ?? "Doctor"}
                    </Text>
                  </TouchableOpacity>
                )}
              />
            ))}
          </ScrollView>

          <Controller
            control={control}
            name="next_visit"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Next Visit Date (YYYY-MM-DD)"
                leftIcon="calendar-outline"
                value={value}
                onChangeText={onChange}
                error={errors.next_visit?.message}
                containerClassName="mb-3"
              />
            )}
          />

          <Controller
            control={control}
            name="notes"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Notes"
                leftIcon="document-text-outline"
                value={value}
                onChangeText={onChange}
                multiline
                containerClassName="mb-4"
              />
            )}
          />

          <Button
            title="Save Follow-up"
            loading={createFollowUp.isPending}
            onPress={handleSubmit(onSubmit)}
            size="sm"
          />
        </View>
      )}

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />
        }
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <ListSkeleton count={3} />
        ) : (
          <>
            <FollowUpTimeline followUps={followUps} />
            {followUps.map((fu) => (
              <TouchableOpacity
                key={fu.id}
                onPress={() => toggleComplete(fu.id, fu.completed)}
                style={{ backgroundColor: colors.card, borderColor: colors.border }}
                className="mb-2 flex-row items-center justify-between rounded-xl border p-3"
              >
                <Text variant="label-sm" style={{ color: colors.textSecondary }}>
                  Tap to mark {fu.completed ? "pending" : "completed"}
                </Text>
                <Ionicons
                  name={fu.completed ? "checkmark-circle" : "ellipse-outline"}
                  size={22}
                  color={fu.completed ? colors.primary : colors.textSecondary}
                />
              </TouchableOpacity>
            ))}
          </>
        )}
      </ScrollView>
    </SafeScreen>
  );
}
