"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateEmployee } from "@/hooks/use-employees";
import { useDepartments } from "@/hooks/use-departments";
import { ApiError } from "@/lib/api";
import {
  requiredText,
  requiredEmail,
  optionalPhone,
  requiredDate,
} from "@/lib/validation";
import { phoneInput } from "@/lib/input-filters";
import {
  TempPasswordDialog,
  type TempCredentials,
} from "@/components/employees/temp-password-dialog";

const schema = z.object({
  fullName: requiredText("Full name"),
  email: requiredEmail,
  phone: optionalPhone.optional(),
  departmentId: z.string().optional(),
  designation: requiredText("Designation", 100),
  employmentType: z.enum(["full_time", "part_time", "contract", "intern"]),
  joinDate: requiredDate("Join date"),
  createLogin: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

/**
 * Adds a person. As "intern" (from the Interns page) the type is preset and,
 * once saved (and any temporary password has been seen), the new intern's
 * profile opens with the internship form so college, mentor and stipend
 * can be filled in straight away.
 */
export function AddEmployeeDialog({ kind = "employee", triggerClassName }: { kind?: "employee" | "intern"; triggerClassName?: string }) {
  const isIntern = kind === "intern";
  const noun = isIntern ? "Intern" : "Employee";
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [credentials, setCredentials] = useState<TempCredentials | null>(null);
  // The intern profile to open after the password dialog closes.
  const [nextInternId, setNextInternId] = useState<string | null>(null);
  const openInternSetup = (id: string) => router.push(`/interns/${id}?setup=1`);
  const blank = { employmentType: isIntern ? ("intern" as const) : ("full_time" as const), designation: isIntern ? "Intern" : "", createLogin: true };
  const { data: departments } = useDepartments();
  const createEmployee = useCreateEmployee();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: blank,
  });

  const onSubmit = (values: FormValues) => {
    createEmployee.mutate(
      {
        ...values,
        departmentId: values.departmentId || undefined,
        phone: values.phone || undefined,
      },
      {
        onSuccess: (res) => {
          toast.success(
            `${res.employee.fullName} was added (${res.employee.employeeCode})`,
          );
          const internId = res.employee.employmentType === "intern" && isIntern ? res.employee.id : null;
          if (res.tempPassword) {
            setNextInternId(internId);
            setCredentials({
              name: res.employee.fullName,
              username: res.employee.employeeCode.toLowerCase(),
              password: res.tempPassword,
            });
          }
          if (res.warning) toast.warning(res.warning);
          reset(blank);
          setOpen(false);
          if (internId && !res.tempPassword) openInternSetup(internId);
        },
        onError: (err) => {
          toast.error(
            err instanceof ApiError ? err.message : `Could not add ${noun.toLowerCase()}`,
          );
        },
      },
    );
  };

  return (
    <>
      <TempPasswordDialog
        credentials={credentials}
        onClose={() => {
          setCredentials(null);
          if (nextInternId) {
            setNextInternId(null);
            openInternSetup(nextInternId);
          }
        }}
      />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger
          render={
            <Button className={triggerClassName}>
              <Plus className="size-4" />
              Add {noun}
            </Button>
          }
        />
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add {noun}</DialogTitle>
            <DialogDescription>
              {isIntern
                ? "Creates the intern's record and login. College, mentor and stipend come next."
                : "Creates the HR record. Optionally provisions a portal login."}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
            noValidate
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="col-span-2 flex flex-col gap-1.5">
                <Label htmlFor="fullName" required>Full name</Label>
                <Input
                  id="fullName"
                  maxLength={150}
                  autoComplete="off"
                  {...register("fullName")}
                />
                {errors.fullName && (
                  <p className="text-sm text-destructive">
                    {errors.fullName.message}
                  </p>
                )}
              </div>
              <div className="col-span-2 flex flex-col gap-1.5">
                <Label htmlFor="email" required>Email</Label>
                <Input
                  id="email"
                  type="email"
                  maxLength={254}
                  autoComplete="off"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-sm text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" {...phoneInput} {...register("phone")} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="joinDate" required>Join date</Label>
                <Input id="joinDate" type="date" {...register("joinDate")} />
                {errors.joinDate && (
                  <p className="text-sm text-destructive">
                    {errors.joinDate.message}
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="designation" required>Designation</Label>
                <Input
                  id="designation"
                  placeholder="e.g. React Developer"
                  maxLength={100}
                  {...register("designation")}
                />
                {errors.designation && (
                  <p className="text-sm text-destructive">
                    {errors.designation.message}
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label required>Employment type</Label>
                <Controller
                  control={control}
                  name="employmentType"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full_time">Full-time</SelectItem>
                        <SelectItem value="part_time">Part-time</SelectItem>
                        <SelectItem value="contract">Contract</SelectItem>
                        <SelectItem value="intern">Intern</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="col-span-2 flex flex-col gap-1.5">
                <Label>Department</Label>
                <Controller
                  control={control}
                  name="departmentId"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Unassigned" />
                      </SelectTrigger>
                      <SelectContent>
                        {(departments ?? []).map((d) => (
                          <SelectItem key={d.id} value={d.id}>
                            {d.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-4 rounded border-input"
                {...register("createLogin")}
              />
              Create a portal login for this employee
            </label>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createEmployee.isPending}>
                {createEmployee.isPending ? "Adding…" : `Add ${noun}`}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
