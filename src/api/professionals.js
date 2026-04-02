import client from "./client"

export const professionalsApi = {
  list: (params) => client.get("/professionals/", { params }).then((r) => r.data),
  get: (id) => client.get(`/professionals/${id}/`).then((r) => r.data),
  create: (data) => client.post("/professionals/", data).then((r) => r.data),
  update: (id, data) => client.put(`/professionals/${id}/`, data).then((r) => r.data),
  delete: (id) => client.delete(`/professionals/${id}/`).then((r) => r.data),

  // Schedule blocks
  scheduleBlocks: {
    list: (params) => client.get("/schedule-blocks/", { params }).then((r) => r.data),
    create: (data) => client.post("/schedule-blocks/", data).then((r) => r.data),
    update: (id, data) => client.put(`/schedule-blocks/${id}/`, data).then((r) => r.data),
    delete: (id) => client.delete(`/schedule-blocks/${id}/`).then((r) => r.data),
  },
}
