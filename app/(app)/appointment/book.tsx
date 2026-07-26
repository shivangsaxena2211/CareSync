import { useState, useMemo } from "react";
import {
  ScrollView,
  View,
  TouchableOpacity,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ionicons } from "@expo/vector-icons";
import { SafeScreen } from "@/components/ui/SafeScreen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { useBookAppointment } from "@/hooks/useAppointments";
import { useDoctors } from "@/hooks/useDoctors";
import { useTheme } from "@/providers/ThemeProvider";
import { SuccessAnimation } from "@/components/ui/SuccessAnimation";
import { bookAppointmentSchema, BookAppointmentFormData } from "@/utils/validators";
import {
  filterTimeSlotsByAvailability,
  getDayOfWeek,
  capitalizeDay,
} from "@/utils/formatters";
import { getApiErrorMessage } from "@/utils/apiErrors";
import { sanitizeFormPayload } from "@/utils/sanitize";
import { TIME_SLOTS, DEPARTMENTS } from "@/constants";

export default function BookAppointmentScreen() {
  const { doctorId } = useLocalSearchParams<{ doctorId?: string }>();
  const { colors } = useTheme();
  const bookMutation = useBookAppointment();
  const { data: doctorsData } = useDoctors({});
  const [error, setError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  const doctors = doctorsData?.pages.flatMap((p) => p.items) ?? [];

  const { control, handleSubmit, watch, setValue, formState: { errors } } =
    useForm<BookAppointmentFormData>({
      resolver: zodResolver(bookAppointmentSchema),
      defaultValues: {
        doctor_id: doctorId ?? "",
        department: "",
        appointment_date: "",
        appointment_time: "",
        reason: "",
      },
    });

  const selectedDoctorId = watch("doctor_id");
  const selectedDate = watch("appointment_date");
  const selectedDoctor = doctors.find((d) => d.id === selectedDoctorId);

  const availableSlots = useMemo(() => {
    if (!selectedDoctor || !selectedDate) return [...TIME_SLOTS];
    const day = getDayOfWeek(selectedDate);
    if (!selectedDoctor.available_days.includes(day)) return [];
    return filterTimeSlotsByAvailability(TIME_SLOTS, selectedDoctor.available_time);
  }, [selectedDoctor, selectedDate]);

  const onSubmit = async (data: BookAppointmentFormData) => {
    setError("");
    try {
      await bookMutation.mutateAsync(sanitizeFormPayload(data));
      setShowSuccess(true);
    } catch (e) {
      setError(getApiErrorMessage(e));
    }
  };

  const minDate = new Date().toISOString().split("T")[0];

  return (
    <SafeScreen edges={["top", "bottom"]}>
      <ScreenHeader title="Book Appointment" subtitle="Schedule an OPD visit" showBack />

      <ScrollView showsVerticalScrollIndicator={false}>
        {error ? (
          <View className="mb-4 rounded-xl bg-danger-50 p-3">
            <Text variant="body-sm" className="text-danger-600">{error}</Text>
          </View>
        ) : null}

        <Text variant="label-md" className="mb-2">Select Doctor</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
          {doctors.map((doc, i) => (
            <TouchableOpacity
              key={doc.id}
              onPress={() => {
                setValue("doctor_id", doc.id);
                setValue("department", doc.department);
              }}
              style={{
                backgroundColor: selectedDoctorId === doc.id ? colors.primaryLight : colors.card,
                borderColor: selectedDoctorId === doc.id ? colors.primary : colors.border,
                marginRight: 10,
                padding: 12,
                borderRadius: 12,
                borderWidth: 1,
                width: 140,
              }}
            >
              <Text variant="label-md" numberOfLines={1}>{doc.name}</Text>
              <Text variant="body-sm" style={{ color: colors.textSecondary }} numberOfLines={1}>
                {doc.specialization}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        {errors.doctor_id && (
          <Text variant="body-sm" className="text-danger-500 mb-3">{errors.doctor_id.message}</Text>
        )}

        {selectedDoctor && (
          <Card className="mb-4">
            <Text variant="label-md" className="mb-2">Doctor Availability</Text>
            <View className="flex-row flex-wrap gap-1">
              {selectedDoctor.available_days.map((d) => (
                <View key={d} style={{ backgroundColor: colors.primaryLight }} className="rounded-full px-2 py-1">
                  <Text variant="label-sm" style={{ color: colors.primary, fontSize: 11 }}>
                    {capitalizeDay(d)}
                  </Text>
                </View>
              ))}
            </View>
            <Text variant="body-sm" style={{ color: colors.textSecondary, marginTop: 8 }}>
              {selectedDoctor.available_time.start} – {selectedDoctor.available_time.end}
            </Text>
          </Card>
        )}

        <Text variant="label-md" className="mb-2">Department</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
          {DEPARTMENTS.map((d) => (
            <Controller
              key={d}
              control={control}
              name="department"
              render={({ field: { onChange, value } }) => (
                <TouchableOpacity
                  onPress={() => onChange(d)}
                  className={`mr-2 rounded-full border px-4 py-2 ${value === d ? "border-primary-600 bg-primary-50" : "border-neutral-200"}`}
                >
                  <Text variant="label-sm">{d}</Text>
                </TouchableOpacity>
              )}
            />
          ))}
        </ScrollView>

        <Controller
          control={control}
          name="appointment_date"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Date (YYYY-MM-DD)"
              placeholder={minDate}
              leftIcon="calendar-outline"
              value={value}
              onChangeText={onChange}
              error={errors.appointment_date?.message}
              containerClassName="mb-4"
            />
          )}
        />

        <Text variant="label-md" className="mb-2">Time Slot</Text>
        {selectedDate && availableSlots.length === 0 ? (
          <Text variant="body-sm" className="text-warning-600 mb-4">
            Doctor not available on this day. Pick another date.
          </Text>
        ) : (
          <View className="mb-4 flex-row flex-wrap gap-2">
            {availableSlots.map((slot) => (
              <Controller
                key={slot}
                control={control}
                name="appointment_time"
                render={({ field: { onChange, value } }) => (
                  <TouchableOpacity
                    onPress={() => onChange(slot)}
                    style={{
                      backgroundColor: value === slot ? colors.primary : colors.card,
                      borderColor: value === slot ? colors.primary : colors.border,
                    }}
                    className="rounded-lg border px-3 py-2"
                  >
                    <Text variant="label-sm" style={{ color: value === slot ? "#FFF" : colors.text }}>
                      {slot}
                    </Text>
                  </TouchableOpacity>
                )}
              />
            ))}
          </View>
        )}

        <Controller
          control={control}
          name="reason"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Reason for visit"
              placeholder="Describe your symptoms or reason"
              leftIcon="document-text-outline"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              multiline
              numberOfLines={3}
              containerClassName="mb-6"
            />
          )}
        />

        <Button
          title="Confirm Booking"
          loading={bookMutation.isPending}
          onPress={handleSubmit(onSubmit)}
          className="mb-8"
        />
      </ScrollView>

      <SuccessAnimation
        visible={showSuccess}
        message="Appointment Booked!"
        onComplete={() => {
          setShowSuccess(false);
          router.back();
        }}
      />
    </SafeScreen>
  );
}
