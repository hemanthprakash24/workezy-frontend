import api from './client';

export const academyApi = {
  getCourses: () => api.get('/academy/courses'),
  getCourseDetail: (slug: string) => api.get(`/academy/courses/${slug}`),
  verifyCertificate: (certificateId: string) => api.get(`/academy/certificates/${certificateId}/verify`),
  getMyLearning: () => api.get('/academy/my-learning'),
  getPlayerCourse: (slug: string) => api.get(`/academy/learn/${slug}`),
  completeLesson: (slug: string, lessonId: string) =>
    api.post(`/academy/learn/${slug}/lessons/${lessonId}/complete`),
  submitAssessment: (slug: string, answers: Record<string, number>, learnerName?: string) =>
    api.post(`/academy/learn/${slug}/assessment`, { answers, learnerName }),
  createCourseOrder: (courseId: string, acceptedPolicyVersion?: string) =>
    api.post('/payments/create-order', {
      itemType: 'academy_course_purchase',
      courseId,
      acceptedPolicyVersion,
    }),
  verifyPayment: (payload: {
    orderId: string;
    paymentId: string;
    signature: string;
    itemType?: string;
    courseId?: string;
  }) => api.post('/payments/verify', payload),
  // Super Admin
  getAdminOverview: () => api.get('/academy/admin/overview'),
  createAdminCourse: (data: any) => api.post('/academy/admin/courses', data),
  updateAdminCourse: (id: string, data: any) => api.put(`/academy/admin/courses/${id}`, data),
  togglePublishCourse: (id: string, isPublished: boolean) =>
    api.patch(`/academy/admin/courses/${id}/publish`, { isPublished }),
  grantComplimentary: (userId: string, courseId: string, reason?: string) =>
    api.post('/academy/admin/enrollments/complimentary', { userId, courseId, reason }),
};
