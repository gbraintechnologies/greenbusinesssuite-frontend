"use client";
import { useRouter } from "next/navigation";
import React from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import Button from "../components/Button";
import PasswordInput from "../components/PasswordInput";
import { FaRegCheckCircle } from "react-icons/fa";
import { changePassword } from "@/services/features/authService";
import { toast } from "sonner";
import useAdmin from "@/hooks/useAdmin";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import useUser from "@/hooks/useUser";
import CompanyThemedButton from "@/components/Buttons/CompanyThemedButton";
import {
  PIN_MAX_LENGTH,
  PIN_POLICY_MESSAGE,
  PASSWORD_POLICY_MESSAGE,
  isNumericPin,
  isStrongPassword,
  type SecretMode,
} from "@/lib/passwordPolicy";
import SecretModeToggle from "@/components/Security/SecretModeToggle";

const schema = yup.object({
  user_id: yup.number(),
  secret_mode: yup.string().oneOf(["password", "pin"]).required(),
  current_password: yup.string(),
  new_password: yup
    .string()
    .required("Enter a password or PIN")
    .test("secret-mode", function (value) {
      const mode = this.parent.secret_mode === "pin" ? "pin" : "password";
      const valid =
        mode === "pin" ? isNumericPin(value) : isStrongPassword(value);
      return (
        valid ||
        this.createError({
          message: mode === "pin" ? PIN_POLICY_MESSAGE : PASSWORD_POLICY_MESSAGE,
        })
      );
    }),
  confirm_password: yup
    .string()
    .oneOf([yup.ref("new_password")], "Passwords do not match")
    .required("Confirm your new password"),
});

function Security() {
  const router = useRouter();
  const { user } = useUser();
  type typeOfSchema = yup.InferType<typeof schema>;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { isSubmitting, errors },
  } = useForm<typeOfSchema>({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: {
      user_id: user?.id,
      secret_mode: "password",
      current_password: "",
      new_password: "",
    },
  });

  const secretMode = (watch("secret_mode") || "password") as SecretMode;
  const chooseMode = (mode: SecretMode) => {
    setValue("secret_mode", mode, { shouldValidate: true });
    setValue("new_password", "");
    setValue("confirm_password", "");
  };

  const onSubmit = async (data: typeOfSchema) => {
    if (data.new_password !== data.confirm_password) {
      toast.success("Password doesn't match", {
        position: "top-center",
        duration: 3000,
      });

      return;
    }
    const payload = {
      currentPassword: data.current_password,
      newPassword: data.new_password,
      confirmPassword: data.new_password,
    };
    await changePassword(payload);

    toast.success("Password changed Successfully", {
      position: "top-center",
      duration: 3000,
    });
    router.push("/client");
  };

  return (
    <div>
      <div>
        <h4 className="font-bold text-lg">Settings and Profile Management</h4>
        <p className="text-sm font-light">From description</p>
      </div>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <div style={{ flex: 1 }} className="mt-10">
          <div style={{ display: "flex", justifyContent: "center" }}>
            <form
              onSubmit={handleSubmit(onSubmit)}
              style={{ display: "flex", width: "600px" }}
            >
              <div style={{ flex: 1, marginRight: "10px" }}>
                <div className="mt-6 w-[600px]">
                  <PasswordInput
                    label="Old password"
                    placeholder="Enter your password"
                    autoComplete="off"
                    {...register("current_password")}
                    error={errors.current_password?.message}
                  />
                </div>
                <div className="mt-6 w-[600px]">
                  <SecretModeToggle mode={secretMode} onChange={chooseMode} />
                  <PasswordInput
                    label={secretMode === "pin" ? "New PIN" : "New password"}
                    placeholder={secretMode === "pin" ? "4 to 6 digits" : "Enter your password"}
                    inputMode={secretMode === "pin" ? "numeric" : "text"}
                    maxLength={secretMode === "pin" ? PIN_MAX_LENGTH : undefined}
                    autoComplete="off"
                    {...register("new_password")}
                    error={errors.new_password?.message}
                  />
                </div>

                <div className="mt-3 w-[600px] mb-2">
                  <PasswordInput
                    label="Confirm password"
                    placeholder="Enter your password"
                    autoComplete="off"
                    {...register("confirm_password")}
                    error={errors.confirm_password?.message}
                  />
                </div>
                <div className="text-gray-500 text-sm">
                  <p className="mt-5">
                    {secretMode === "pin" ? "PIN requirements" : "Password requirements"}
                  </p>
                  <div className="flex flex-wrap items-center justify-start gap-x-3 gap-y-1 py-2">
                    {secretMode === "pin" ? (
                      <>
                        <span className="inline-flex items-center">
                          <FaRegCheckCircle fontSize={"small"} />
                          <h1>&nbsp;4 to 6 digits</h1>
                        </span>
                        <span className="inline-flex items-center">
                          <FaRegCheckCircle fontSize={"small"} />
                          <h1>&nbsp;numbers only</h1>
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="inline-flex items-center">
                          <FaRegCheckCircle fontSize={"small"} />
                          <h1>&nbsp;8 characters minimum</h1>
                        </span>
                        <span className="inline-flex items-center">
                          <FaRegCheckCircle fontSize={"small"} />
                          <h1>&nbsp;uppercase and lowercase</h1>
                        </span>
                        <span className="inline-flex items-center">
                          <FaRegCheckCircle fontSize={"small"} />
                          <h1>&nbsp;one number</h1>
                        </span>
                        <span className="inline-flex items-center">
                          <FaRegCheckCircle fontSize={"small"} />
                          <h1>&nbsp;one special character</h1>
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </form>
          </div>
          <div className="float-right">
            <CompanyThemedButton
              type="submit"
              onClick={handleSubmit(onSubmit)}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  {" "}
                  <AiOutlineLoading3Quarters
                    size={16}
                    className="animate-spin"
                  />{" "}
                  Saving Changes
                </span>
              ) : (
                "Save Changes"
              )}
            </CompanyThemedButton>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Security;
