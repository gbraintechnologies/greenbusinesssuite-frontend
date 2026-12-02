import authApi from "../axiosAuthClient";

export const allPermissions = (_limit: number = 400, _offset: number = 0) => {
  return () =>
    authApi.get(`/roles/permissions`).then((res) => {
      const data = res.data;
      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.content)) return data.content;
      if (Array.isArray(data?.permissions)) return data.permissions;
      return [];
    });
};

export const updateMultiPermissionForRole = (
  payload: { permission_ids: number[] },
  roleID: number,
) => {
  return authApi.post(
    `/apps/permissions/update_multi_permissions_for_role/${roleID}`,
    payload,
  );
};
