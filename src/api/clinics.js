import client from "./client"

export const clinicsApi = {
  getTenant: (id) => client.get(`/tenants/${id}/`).then((r) => r.data),
  updateTenant: (id, data) => client.put(`/tenants/${id}/`, data).then((r) => r.data),
}
