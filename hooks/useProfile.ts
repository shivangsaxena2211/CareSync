import { useMutation, useQueryClient } from "@tanstack/react-query";
import { patientService } from "@/services";
import { useAuthContext } from "@/providers/AuthProvider";
import type { UpdatePatientPayload } from "@/types";

export function useUpdateProfile() {
  const { patient, setPatient } = useAuthContext();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdatePatientPayload) =>
      patientService.update(patient!.id, payload),
    onSuccess: (updated) => {
      setPatient(updated);
      qc.setQueryData(["auth", "me"], updated);
    },
  });
}
