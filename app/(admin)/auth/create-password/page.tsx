"use client";
import React, { useEffect, useState } from "react";
import Button from "./components/Button";
import PasswordInput from "./components/PasswordInput";
import { FiAlertCircle } from "react-icons/fi";
import Logo from "../(login)/components/Logo";
import Link from "next/link";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import useAdmin from "@/hooks/useAdmin";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { AiOutlineLoading3Quarters } from "react-icons/ai";
import SuccessIcon from "@/public/icons/SuccessIcon";
import { useSearchParams } from "next/navigation";
import services from "@/services";
import { strongPasswordField } from "@/lib/passwordPolicy";

const schema = yup.object({
  user_id: yup.number(),
  new_password: strongPasswordField("Password is required"),
  current_password: yup.string(),
  confirm_password: yup
    .string()
    .oneOf([yup.ref("new_password")], "Passwords do not match")
    .required("Confirm your new password"),
});

function CreatePassword() {
  const { admin, setAdmin } = useAdmin();
  const router = useRouter();
  type typeOfSchema = yup.InferType<typeof schema>;
  const [loginError, setLoginError] = useState<string | null>(null);
  const [status, setStatus] = useState("main");
  const searchParams = useSearchParams();
  const password = searchParams.get("temp");

  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<typeOfSchema>({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: {
      user_id: admin?.id,
      current_password: password!,
      new_password: "",
    },
  });

  const onSubmit = async (data: typeOfSchema) => {
    const passwordPayload = {
      user_id: data.user_id,
      current_password: data.current_password,
      new_password: data.new_password,
    };

    services
      .changePassword(passwordPayload)
      .then((res) => {
        const userStatusPayload = {
          id: admin.id,
          email: admin.email,
          username: admin.email,
          first_name: admin.first_name,
          last_name: admin.last_name,
          phone_number: admin.phone_number,
          mobile_phone_number: admin.mobile_phone_number,
          user_status: "ACTIVE",
        };

        setStatus("success");

        services
          .updateUser(userStatusPayload.id, userStatusPayload)
          .then(() => {
            //
          })
          .catch((e) => {
            // toast.error("Error updating user information");
          });
      })
      .catch((e) => {
        toast.error("Error changing password");
      });
  };

  return (
    <div>
      <div className="flex px-4 md:flex flex-[2] items-center justify-center py-12 mt-20">
        <div className="mb-10">
          <div className="flex items-left justify-left mb-10">
            <Link href="/">
          <Logo src={"/brand/greensuite_logo_on_light.png"} width={160} height={54} className="h-9 w-auto" />
            </Link>
          </div>
          {status === "main" && (
            <div>
              <form
                className=" loginFrame flex flex-col max-w-[414px] w-full gap-y-6 shadow-2xl py-10 bg-white p-6 rounded-[20px]"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSubmit(onSubmit);
                }}
              >
                <h6 className="font-bold text-xl">Create a new password</h6>
                <p>
                  Create a new password for your account to secure your account
                </p>
                <div>
                  <PasswordInput
                    label="New password"
                    placeholder="Enter your password"
                    autoComplete="off"
                    {...register("new_password")}
                    error={errors.new_password?.message}
                  />
                </div>
                <div className="mb-2">
                  <PasswordInput
                    label="Confirm Password"
                    placeholder="Enter your password"
                    autoComplete="off"
                    {...register("confirm_password")}
                    error={errors.confirm_password?.message}
                  />
                  {loginError && (
                    <div className="flex items-center justify-start py-2">
                      <FiAlertCircle fontSize={"small"} color={"red"} />
                      <p className="ml-2 text-sm text-red-600 font-normal">
                        {loginError}
                      </p>
                    </div>
                  )}
                </div>
                <Button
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
                      Creating Password
                    </span>
                  ) : (
                    "Create Password"
                  )}
                </Button>
              </form>
            </div>
          )}
          {status === "success" && (
            <div className="loginFrame flex flex-col max-w-[414px] w-full gap-y-6 shadow-2xl py-10 bg-white p-6 rounded-[20px]">
              <SuccessIcon />
              <h1 className="font-semibold text-2xl">
                Password creation Successful
              </h1>
              <p className="opacity-50 font-light text-sm mt-2 mb-5">
                Create new password for your Green Business Suite account to secure your account
              </p>
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Button
                  className=""
                  type="submit"
                  onClick={() => {
                    setAdmin(null);
                    router.push("/auth");
                  }}
                >
                  Go to Login
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="flex flex-col mt-20 items-center ">
        <div className="flex items-center gap-x-4 text-xs text-opacity-30 text-black font-medium">
          <p className="font-xs">&copy;&nbsp;Green Business Suite</p>
          <p>&bull;&nbsp;Contact</p>
          <p>&bull;&nbsp;Privacy policy</p>
        </div>
      </div>
    </div>
  );
}

export default CreatePassword;
