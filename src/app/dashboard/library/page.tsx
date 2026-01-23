'use client'
import React, { useState, useEffect } from 'react'
import { ToastContainer, toast } from 'react-toastify'
import { FiPlus, FiDownload, FiFile, FiImage, FiVideo, FiFileText, FiUsers, FiBook, FiBriefcase, FiTrash2 } from 'react-icons/fi'
import Layout from '@/components/Layout'

interface LibraryItem {
  id: number
  title: string
  description: string
  type: 'student' | 'teacher' | 'job'
  file_path: string
  file_url: string
  thumbnail_path?: string
  thumbnail_url?: string
  created_at: string
  updated_at: string
}

interface FormData {
  title: string
  description: string
  type: 'student' | 'teacher' | 'job'
  file: File | null
}

const Modal = ({ isOpen, onClose, children, title }: { isOpen: boolean, onClose: () => void, children: React.ReactNode, title: string }) => {
  if (!isOpen) return null
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="relative bg-white border border-gray-200 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white z-10 p-6 border-b border-gray-200 flex justify-between items-center rounded-t-2xl">
          <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition-all duration-300">
            ×
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

const FileIcon = ({ fileType }: { fileType?: string }) => {
  if (!fileType) return <FiFile className="w-6 h-6 text-gray-400" />
  
  if (fileType.includes('image')) return <FiImage className="w-6 h-6 text-blue-500" />
  if (fileType.includes('video')) return <FiVideo className="w-6 h-6 text-purple-500" />
  if (fileType.includes('pdf')) return <FiFileText className="w-6 h-6 text-red-500" />
  if (fileType.includes('docx')) return <FiFileText className="w-6 h-6 text-red-500" />
  
  return <FiFile className="w-6 h-6 text-gray-400" />
}

export default function LibraryManagementPage() {
  const [studentItems, setStudentItems] = useState<LibraryItem[]>([])
  const [teacherItems, setTeacherItems] = useState<LibraryItem[]>([])
  const [jobItems, setJobItems] = useState<LibraryItem[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitClicked, setSubmitClicked] = useState(false)

  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    type: 'student',
    file: null
  })

  const API_URL = '/api'

  // Pagination state
  const [studentPage, setStudentPage] = useState(1)
  const [studentLastPage, setStudentLastPage] = useState(1)
  const [teacherPage, setTeacherPage] = useState(1)
  const [teacherLastPage, setTeacherLastPage] = useState(1)
  const [jobPage, setJobPage] = useState(1)
  const [jobLastPage, setJobLastPage] = useState(1)
  const [loadingStudent, setLoadingStudent] = useState(false)
  const [loadingTeacher, setLoadingTeacher] = useState(false)
  const [loadingJob, setLoadingJob] = useState(false)

  // Fetch student libraries
  const fetchStudentLibraries = async (page = 1) => {
    try {
      setLoadingStudent(true)
      const res = await fetch(`${API_URL}/student-libraries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filters: {},
          orderBy: 'created_at',
          orderByDirection: 'desc',
          perPage: 6,
          page,
          paginate: true
        })
      })
      const data = await res.json()

      if (data.data && Array.isArray(data.data)) {
        setStudentItems(data.data)
        setStudentPage(data.meta?.current_page || page)
        setStudentLastPage(data.meta?.last_page || 1)
      } else if (Array.isArray(data)) {
        setStudentItems(data)
        setStudentPage(1)
        setStudentLastPage(1)
      } else {
        console.log('Student libraries response:', data)
        setStudentItems([])
      }
    } catch (err) {
      console.error('Fetch student libraries error:', err)
      toast.error('Error loading student libraries')
      setStudentItems([])
    } finally {
      setLoadingStudent(false)
    }
  }

  // Fetch teacher libraries
  const fetchTeacherLibraries = async (page = 1) => {
    try {
      setLoadingTeacher(true)
      const res = await fetch(`${API_URL}/teacher-libraries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filters: {},
          orderBy: 'created_at',
          orderByDirection: 'desc',
          perPage: 6,
          page,
          paginate: true
        })
      })
      const data = await res.json()
      
      if (data.data && Array.isArray(data.data)) {
        setTeacherItems(data.data)
        setTeacherPage(data.meta?.current_page || page)
        setTeacherLastPage(data.meta?.last_page || 1)
      } else if (Array.isArray(data)) {
        setTeacherItems(data)
        setTeacherPage(1)
        setTeacherLastPage(1)
      } else {
        console.log('Teacher libraries response:', data)
        setTeacherItems([])
      }
    } catch (err) {
      console.error('Fetch teacher libraries error:', err)
      setTeacherItems([])
    } finally {
      setLoadingTeacher(false)
    }
  }

  // Fetch job libraries
  const fetchJobLibraries = async (page = 1) => {
    try {
      setLoadingJob(true)
      const res = await fetch(`${API_URL}/job-libraries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filters: {},
          orderBy: 'created_at',
          orderByDirection: 'desc',
          perPage: 6,
          page,
          paginate: true
        })
      })
      const data = await res.json()
      
      if (data.data && Array.isArray(data.data)) {
        setJobItems(data.data)
        setJobPage(data.meta?.current_page || page)
        setJobLastPage(data.meta?.last_page || 1)
      } else if (Array.isArray(data)) {
        setJobItems(data)
        setJobPage(1)
        setJobLastPage(1)
      } else {
        console.log('Job libraries response:', data)
        setJobItems([])
      }
    } catch (err) {
      console.error('Fetch job libraries error:', err)
      toast.error('Error loading job libraries')
    } finally {
      setLoadingJob(false)
    }
  }

  useEffect(() => {
    fetchStudentLibraries(1)
    fetchTeacherLibraries(1)
    fetchJobLibraries(1)
  }, [])

  // Create Library Item
  const createLibraryItem = async (payload: FormData): Promise<boolean> => {
    try {
      const formPayload = new FormData()
      formPayload.append('title', payload.title)
      formPayload.append('description', payload.description)
      formPayload.append('type', payload.type)
      if (payload.file) {
        formPayload.append('file', payload.file)
      }

      const res = await fetch(`${API_URL}/libraries`, {
        method: 'POST',
        body: formPayload
      })
      
      const data = await res.json()
      
      if (res.status === 201 || data.message === 'File uploaded successfully') {
        return true
      } else {
        throw new Error(data.message || 'Failed to add library item')
      }
    } catch (err) {
      console.error('Create library error:', err)
      throw err
    }
  }

  // Modal Handlers
  const openAddModal = () => {
    setFormData({
      title: '',
      description: '',
      type: 'student',
      file: null
    })
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    const newFormData = { ...formData, [name]: value }
    
    // إذا تم تغيير النوع إلى job وإذا كان هناك ملف محدد، قم بإزالة الملف
    if (name === 'type' && value === 'job' && formData.file) {
      newFormData.file = null
    }
    
    setFormData(newFormData)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return
    const file = e.target.files[0]
    
    // التحقق من نوع الملف المسموح به
    const allowedTypes = [
      'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
      'video/mp4', 'video/avi', 'video/mov', 'video/wmv',
      'application/pdf', 
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]
    
    if (!allowedTypes.includes(file.type)) {
      toast.error('File type not supported. Please upload images, videos, PDF, or Word documents.')
      return
    }
    
    setFormData(prev => ({ ...prev, file }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // منع الضغط المتعدد على الزر
    if (isSubmitting || submitClicked) {
      toast.warning('Please wait, submission is in progress...')
      return
    }
    
    setIsSubmitting(true)
    setSubmitClicked(true)
    
    try {
      // Validation
      if (!formData.title.trim()) {
        throw new Error('Title is required')
      }
      if (!formData.description.trim()) {
        throw new Error('Description is required')
      }
      
      // الملف إجباري فقط لـ student و teacher، اختياري لـ job
      if (formData.type !== 'job' && !formData.file) {
        throw new Error('Please select a file')
      }

      const success = await createLibraryItem(formData)
      
      if (success) {
        toast.success('Library item added successfully!')
        // Refresh current pages after adding
        await Promise.all([
          fetchStudentLibraries(studentPage),
          fetchTeacherLibraries(teacherPage),
          fetchJobLibraries(jobPage)
        ])
        closeModal()
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error adding library item'
      toast.error(errorMessage)
      console.error('Submit error:', err)
    } finally {
      // إعادة تفعيل الزر بعد ثانيتين لمنع الضغط المتعدد
      setTimeout(() => {
        setIsSubmitting(false)
        setSubmitClicked(false)
      }, 2000)
    }
  }

  const downloadFile = (fileUrl: string, fileName: string) => {
    try {
      const link = document.createElement('a')
      link.href = fileUrl
      link.download = fileName
      link.target = '_blank'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (err) {
      toast.error('Error downloading file')
      console.error('Download error:', err)
    }
  }

  // Delete single library item by id
  const deleteLibraryItem = async (id: number, type: 'student' | 'teacher' | 'job') => {
    if (!confirm('Are you sure you want to delete this item?')) return

    try {
      const res = await fetch(`${API_URL}/libraries/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      })

      const data = await res.json().catch(() => null)

      if (res.ok || (data && (data.result === 'Success' || data.result === 'success' || data.message))) {
        toast.success(data?.message || 'Item deleted successfully')

        // remove from local state without refetching everything
        if (type === 'student') setStudentItems(prev => prev.filter(i => i.id !== id))
        if (type === 'teacher') setTeacherItems(prev => prev.filter(i => i.id !== id))
        if (type === 'job') setJobItems(prev => prev.filter(i => i.id !== id))
      } else {
        toast.error(data?.message || 'Failed to delete item')
      }
    } catch (err) {
      console.error('Delete library item error:', err)
      toast.error('Error deleting item')
    }
  }

  // Get latest 3 items for preview
  const latestStudentItems = studentItems.slice(0, 3)
  const latestTeacherItems = teacherItems.slice(0, 3)
  const latestJobItems = jobItems.slice(0, 3)

  const getFileType = (filePath: string) => {
    const extension = filePath.split('.').pop()?.toLowerCase()
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension || '')) return 'image'
    if (['mp4', 'avi', 'mov', 'wmv'].includes(extension || '')) return 'video'
    if (['pdf'].includes(extension || '')) return 'pdf'
    if (['doc', 'docx'].includes(extension || '')) return 'document'
    return 'file'
  }

  return (
    <Layout>
      <div className="p-6 bg-gray-50 min-h-screen">
        <ToastContainer 
          position="top-right" 
          autoClose={3000} 
          theme="light"
        />
        
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Library Management</h1>
              <p className="text-gray-600">
                Free resources Items: <span className="font-semibold text-green-600">{studentItems.length}</span>
                {' • '}
                National identity Items: <span className="font-semibold text-blue-600">{teacherItems.length}</span>
                {' • '}
                Job Items: <span className="font-semibold text-purple-600">{jobItems.length}</span>
              </p>
            </div>
            
            <button 
              onClick={openAddModal} 
              className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors"
            >
              <FiPlus className="mr-2" /> Add New Item
            </button>
          </div>
        </div>

        {/* Latest Items Preview */}
        <div className="space-y-8">
          {/* Student Libraries */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-green-100 rounded-lg">
                <FiUsers className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Free resources</h2>
                <p className="text-gray-600">Latest resources for Free</p>
              </div>
            </div>

            {latestStudentItems.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FiBook className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No student library items yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {latestStudentItems.map((item) => {
                  const fileType = getFileType(item.file_path)
                  
                  return (
                    <div key={item.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow relative">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start gap-3">
                          <FileIcon fileType={fileType} />
                          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                            Free
                          </span>
                        </div>
                        <button
                          onClick={() => deleteLibraryItem(item.id, 'student')}
                          title="Delete"
                          className="text-red-500 hover:text-red-700 ml-2 p-1 rounded-md"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                        {item.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <button
                          onClick={() => downloadFile(item.file_url, item.title)}
                          className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm transition-colors"
                        >
                          <FiDownload size={14} />
                          Download
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Teacher Libraries */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FiBook className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">National identity</h2>
                <p className="text-gray-600">Latest resources for National identity</p>
              </div>
            </div>

            {latestTeacherItems.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FiBook className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No National identity library items yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {latestTeacherItems.map((item) => {
                  const fileType = getFileType(item.file_path)
                  
                  return (
                    <div key={item.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow relative">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start gap-3">
                          <FileIcon fileType={fileType} />
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-medium">
                            National identity
                          </span>
                        </div>
                        <button
                          onClick={() => deleteLibraryItem(item.id, 'teacher')}
                          title="Delete"
                          className="text-red-500 hover:text-red-700 ml-2 p-1 rounded-md"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                        {item.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <button
                          onClick={() => downloadFile(item.file_url, item.title)}
                          className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm transition-colors"
                        >
                          <FiDownload size={14} />
                          Download
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Job Libraries */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-purple-100 rounded-lg">
                <FiBriefcase className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Job Resources</h2>
                <p className="text-gray-600">Latest resources for Job Seekers</p>
              </div>
            </div>

            {latestJobItems.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FiBriefcase className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No job library items yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {latestJobItems.map((item) => {
                  const fileType = item.file_path ? getFileType(item.file_path) : null
                  
                  return (
                    <div key={item.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow relative">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start gap-3">
                          {fileType ? (
                            <FileIcon fileType={fileType} />
                          ) : (
                            <div className="w-6 h-6 text-gray-400 flex items-center justify-center">
                              <span className="text-xs font-bold">📄</span>
                            </div>
                          )}
                          <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full font-medium">
                            Job
                          </span>
                        </div>
                        <button
                          onClick={() => deleteLibraryItem(item.id, 'job')}
                          title="Delete"
                          className="text-red-500 hover:text-red-700 ml-2 p-1 rounded-md"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                        {item.description}
                      </p>
                      <div className="flex items-center justify-between">
                        {item.file_url ? (
                          <button
                            onClick={() => downloadFile(item.file_url, item.title)}
                            className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm transition-colors"
                          >
                            <FiDownload size={14} />
                            Download
                          </button>
                        ) : (
                          <span className="text-sm text-gray-500">No file attached</span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Modal - Add New Item */}
        <Modal 
          isOpen={isModalOpen} 
          onClose={closeModal}
          title="Add New Library Item"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-gray-700 mb-2 font-medium">Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter item title..."
                className="w-full border border-gray-300 text-gray-800 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
                required
                disabled={isSubmitting}
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-gray-700 mb-2 font-medium">Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Enter item description..."
                rows={4}
                className="w-full border border-gray-300 text-gray-800 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 resize-none"
                required
                disabled={isSubmitting}
              />
            </div>

            {/* Type - Select Audience */}
            <div>
              <label className="block text-gray-700 mb-2 font-medium">Select Audience *</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                className="w-full border border-gray-300 text-gray-800 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
                required
                disabled={isSubmitting}
              >
                <option value="student">For Free resources</option>
                <option value="teacher">For National identity</option>
                <option value="job">For Job Resources</option>
              </select>
              <p className="text-sm text-gray-500 mt-1">
                {formData.type === 'student' 
                  ? 'This item will be shown in free resources section (File is required)' 
                  : formData.type === 'teacher'
                  ? 'This item will be shown in national identity section (File is required)'
                  : 'This item will be shown in job resources section (File is optional)'
                }
              </p>
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-gray-700 mb-2 font-medium">
                File {formData.type !== 'job' ? '*' : '(Optional)'}
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center transition-all duration-300 hover:border-blue-400">
                <FiFile className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 mb-2">
                  {formData.type === 'job' 
                    ? 'Choose a file to upload (Optional)' 
                    : 'Choose a file to upload'
                  }
                </p>
                <label className={`inline-flex items-center gap-2 text-white px-4 py-2 rounded-lg cursor-pointer transition-colors ${isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}>
                  <FiPlus />
                  <span>Choose File</span>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="hidden"
                    required={formData.type !== 'job'}
                    disabled={isSubmitting}
                  />
                </label>
                <p className="text-gray-500 text-sm mt-3">Supports: Images, Videos, PDF, Word Documents</p>
                {formData.type === 'job' && (
                  <p className="text-gray-400 text-xs mt-2">File is optional for job resources</p>
                )}
              </div>
              
              {/* Show selected file name */}
              {formData.file && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileIcon fileType={formData.file.type} />
                      <span className="text-sm text-gray-700">{formData.file.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, file: null }))}
                      className="text-red-500 hover:text-red-700 text-sm"
                      disabled={isSubmitting}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 border-t border-gray-200">
              <button 
                type="button" 
                onClick={closeModal} 
                className="flex-1 bg-gray-500 hover:bg-gray-600 text-white px-4 py-3 rounded-lg transition-colors font-medium disabled:opacity-50"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className={`flex-1 text-white px-4 py-3 rounded-lg transition-all duration-300 font-medium ${isSubmitting 
                  ? 'bg-blue-400 cursor-not-allowed' 
                  : 'bg-blue-600 hover:bg-blue-700 hover:scale-[1.02] active:scale-95'
                }`}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Adding...</span>
                  </div>
                ) : submitClicked ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-pulse">Processing...</div>
                  </div>
                ) : (
                  'Add Item'
                )}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </Layout>
  )
}