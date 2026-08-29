import axios from 'axios'

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    withCredentials: true,
})

export const getInterviewReport = async ({ jobDescription, selfDescription, resumeFile }) => {
    const formData = new FormData()
    formData.append("jobDescription", jobDescription)
    formData.append("selfDescription", selfDescription)
    formData.append("resume", resumeFile)

    const response = await api.post(`/api/interview/`, formData, {
        headers: {
            "Content-Type": "multipart/form-data"
        }
    })

    return response.data.interviewReport ?? response.data
}

export const getInterviewReportById = async (interviewId) => {
    const response = await api.get(`/api/interview/report/${interviewId}`)

    return response.data.interviewReport ?? response.data
}

export const getAllInterviewReports = async () => {
    const response = await api.get("/api/interview")
    return response.data
}