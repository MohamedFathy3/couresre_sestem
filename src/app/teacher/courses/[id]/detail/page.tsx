/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'
import React, { useState, useEffect, useRef } from 'react'
import { 
   FiSave, FiX, FiTrash2, FiPlus, FiFileText, 
  FiArrowLeft, FiEye, FiDownload, FiCalendar, FiClock, 
  FiPlay, FiExternalLink, FiYoutube, FiFilm, FiLink, 
  FiBook, FiUpload 
} from 'react-icons/fi'
import { ToastContainer, toast } from 'react-toastify'
import Link from 'next/link'
import Layout from '@/components/Layoutteacher'
import { useParams } from 'next/navigation'
import 'react-toastify/dist/ReactToastify.css'

interface CourseDetail {
  id: number
  course_id: string
  title: string
  description?: string | null
  content_type?: string | null
  content_link?: string | null
  file?: string | null
  created_at: string
  session_date?: string | null
  session_time?: string | null
  file_path?: string | null
}

interface FileWithPreview {
  file: File
  preview: string
  progress?: number
  status?: 'pending' | 'uploading' | 'success' | 'error'
  speed?: string
  remainingTime?: number
}

// الدوال المساعدة
const getVideoType = (url: string | null | undefined): string => {
  if (!url) return 'unknown'
  
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    return 'youtube'
  } else if (url.includes('vimeo.com')) {
    return 'vimeo'
  } else if (url.includes('zoom.us')) {
    return 'zoom'
  } else if (url.match(/\.(mp4|webm|ogg|mov|avi)$/i)) {
    return 'direct'
  } else if (url.match(/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt)$/i)) {
    return 'file'
  } else {
    return 'unknown'
  }
}

const getYouTubeId = (url: string): string | null => {
  if (!url) return null
  
  const standardRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/
  const standardMatch = url.match(standardRegex)
  if (standardMatch) return standardMatch[1]
  
  const liveRegex = /youtube\.com\/live\/([^"&?\/\s]{11})/
  const liveMatch = url.match(liveRegex)
  if (liveMatch) return liveMatch[1]
  
  const paramsRegex = /youtube\.com\/watch\?.*v=([^"&?\/\s]{11})/
  const paramsMatch = url.match(paramsRegex)
  if (paramsMatch) return paramsMatch[1]
  
  return null
}

const getVimeoId = (url: string): string | null => {
  const regex = /vimeo\.com\/(\d+)/
  const match = url.match(regex)
  return match ? match[1] : null
}

const getFileExtension = (path: string | null | undefined): string => {
  if (!path) return 'file'
  return path.split('.').pop()?.toLowerCase() || 'file'
}

const formatTimeForAPI = (time: string | null | undefined): string => {
  if (!time) return ''
  if (time.includes(':')) {
    const parts = time.split(':')
    return `${parts[0]}:${parts[1]}`
  }
  return time
}

const handleZoomLink = (url: string, title: string) => {
  if (url.includes('zoom.us')) {
    window.open(url, '_blank', 'noopener,noreferrer')
    toast.info('جاري فتح رابط Zoom في نافذة جديدة')
  } else {
    window.open(url, '_blank', 'noopener,noreferrer')
  }
}

// VideoModal Component
const VideoModal = ({ 
  isOpen, 
  onClose, 
  videoUrl, 
  title, 
  detail 
}: { 
  isOpen: boolean
  onClose: () => void
  videoUrl: string
  title: string
  detail: CourseDetail
}) => {
  if (!isOpen) return null

  const videoType = getVideoType(videoUrl)
  const isZoomLink = videoUrl.includes('zoom.us')

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-lg flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="relative w-full max-w-6xl bg-white rounded-2xl overflow-hidden animate-scaleIn border border-gray-200 shadow-2xl">
        <div className="flex justify-between items-center p-6 bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              {isZoomLink ? <FiLink className="text-white text-xl" /> : 
               videoType === 'youtube' ? <FiYoutube className="text-white text-xl" /> : 
               <FiFilm className="text-white text-xl" />}
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">{title}</h3>
              <p className="text-gray-600 text-sm mt-1">
                {isZoomLink ? 'Zoom Link' : 
                 videoType === 'youtube' ? 'YouTube Video' : 
                 videoType === 'vimeo' ? 'Vimeo Video' : 'Direct Video'}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-all duration-300 transform hover:rotate-90 p-2 rounded-full hover:bg-gray-100"
          >
            <FiX size={24} />
          </button>
        </div>
        
        <div className="p-2 bg-gray-50">
          {isZoomLink ? (
            <div className="aspect-video bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg flex flex-col items-center justify-center p-8 border border-blue-200">
              <div className="text-6xl mb-4 text-blue-600">🔗</div>
              <h4 className="text-2xl font-bold text-gray-800 mb-2">Zoom Link</h4>
              <p className="text-gray-600 mb-6 text-center">Zoom link will be opened in a new window</p>
              <div className="flex gap-4">
                <button
                  onClick={() => {
                    window.open(videoUrl, '_blank', 'noopener,noreferrer')
                    onClose()
                  }}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center gap-2"
                >
                  <FiExternalLink />
                  Zoom Link
                </button>
                <button
                  onClick={onClose}
                  className="bg-gradient-to-r from-gray-200 to-gray-300 hover:from-gray-300 hover:to-gray-400 text-gray-700 px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : videoType === 'youtube' ? (
            <div className="aspect-video bg-black">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${getYouTubeId(videoUrl)}`}
                title={title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : videoType === 'vimeo' ? (
            <div className="aspect-video bg-black">
              <iframe
                className="w-full h-full"
                src={`https://player.vimeo.com/video/${getVimeoId(videoUrl)}`}
                title={title}
                frameBorder="0"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="aspect-video bg-black">
              <video 
                className="w-full h-full"
                controls
                controlsList="nodownload"
                autoPlay
              >
                <source src={videoUrl} type="video/mp4" />
                <source src={videoUrl} type="video/webm" />
              website does not support the video tag.
              </video>
            </div>
          )}
        </div>

        <div className="p-6 bg-white border-t border-gray-200">
          <h4 className="text-lg font-semibold text-gray-800 mb-3">Content Details</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <span className="font-medium text-gray-700">type:</span>
              <span className="bg-blue-100 px-2 py-1 rounded-md text-blue-700 border border-blue-200">
                {detail.content_type === 'video' ? 'Video' : 'Zoom'}
              </span>
            </div>
            
            {detail.session_date && (
              <div className="flex items-center gap-2 text-gray-600">
                <span className="font-medium text-gray-700">Data:</span>
                <span className="flex items-center gap-1 bg-purple-100 px-2 py-1 rounded-md text-purple-700 border border-purple-200">
                  <FiCalendar size={14} />
                  {detail.session_date}
                </span>
              </div>
            )}
            
            {detail.session_time && (
              <div className="flex items-center gap-2 text-gray-600">
                <span className="font-medium text-gray-700">Time:</span>
                <span className="flex items-center gap-1 bg-green-100 px-2 py-1 rounded-md text-green-700 border border-green-200">
                  <FiClock size={14} />
                  {formatTimeForAPI(detail.session_time)}
                </span>
              </div>
            )}
            
            <div className="flex items-center gap-2 text-gray-600">
              <span className="font-medium text-gray-700">Created At:</span>
              <span>{new Date(detail.created_at).toLocaleDateString('ar-EG')}</span>
            </div>
          </div>
          
          {detail.description && (
            <div className="mt-4">
              <span className="font-medium text-gray-700 block mb-1">Description:</span>
              <p className="text-gray-600 text-sm leading-relaxed">{detail.description}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// PDF Modal Component
const PDFModal = ({ 
  isOpen, 
  onClose, 
  pdfUrl, 
  title 
}: { 
  isOpen: boolean
  onClose: () => void
  pdfUrl: string
  title: string
}) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-lg flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="relative w-full max-w-6xl bg-white rounded-2xl overflow-hidden animate-scaleIn border border-gray-200 shadow-2xl h-[90vh]">
        <div className="flex justify-between items-center p-6 bg-gradient-to-r from-red-50 to-red-100 border-b border-red-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-600 rounded-lg">
              <FiBook className="text-white text-xl" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">{title}</h3>
              <p className="text-gray-600 text-sm mt-1">PDF Document</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={pdfUrl}
              download
              className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-300 transform hover:scale-105"
            >
              <FiDownload />
              Download
            </a>
            <button 
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 transition-all duration-300 transform hover:rotate-90 p-2 rounded-full hover:bg-gray-100"
            >
              <FiX size={24} />
            </button>
          </div>
        </div>
        
        <div className="h-full bg-gray-50 p-4">
          <iframe
            src={pdfUrl}
            className="w-full h-full rounded-lg border border-gray-300"
            title={title}
          />
        </div>
      </div>
    </div>
  )
}

// Main Component
export default function CourseDetailsPage() {
  const params = useParams()
  const courseId = params.id as string
  
  const [courseDetails, setCourseDetails] = useState<CourseDetail[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<Partial<CourseDetail & { fileToUpload?: File }>>({})
  const [showAddForm, setShowAddForm] = useState(false)
  const [selectedVideo, setSelectedVideo] = useState<{url: string, title: string, detail: CourseDetail} | null>(null)
  const [selectedPDF, setSelectedPDF] = useState<{url: string, title: string} | null>(null)
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false)
  const [isPDFModalOpen, setIsPDFModalOpen] = useState(false)
  const [savingId, setSavingId] = useState<number | null>(null)
  const [uploading, setUploading] = useState(false)
  const [overallProgress, setOverallProgress] = useState(0)
  const [uploadedFilePaths, setUploadedFilePaths] = useState<string[]>([])
  
  const [newDetail, setNewDetail] = useState({
    course_id: courseId || '',
    title: '',
    description: '',
    content_type: 'video',
    content_link: '',
    file: [] as FileWithPreview[],
    session_date: '',
    session_time: ''
  })
  
  const API_URL = '/api'
  const MAX_FILE_SIZE = 31 * 1024 * 1024 // 31 MB

  // Function to upload file to server
  const uploadFileToServer = async (file: File, detailId: number): Promise<string> => {
    return new Promise((resolve, reject) => {
      const formData = new FormData()
      formData.append('file', file)
      
      const xhr = new XMLHttpRequest()
      const startTime = Date.now()
      
      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          const percentComplete = Math.round((event.loaded / event.total) * 100)
          
          // حساب سرعة التحميل والوقت المتبقي
          const elapsedTime = (Date.now() - startTime) / 1000 // seconds
          const speed = event.loaded / elapsedTime // bytes/sec
          const speedMBps = (speed / (1024 * 1024)).toFixed(1)
          const remainingBytes = event.total - event.loaded
          const remainingTime = Math.round(remainingBytes / speed)
          
          setNewDetail(prev => ({
            ...prev,
            file: prev.file.map(f => 
              f.file === file ? { 
                ...f, 
                progress: percentComplete, 
                status: 'uploading',
                speed: speedMBps,
                remainingTime: remainingTime
              } : f
            )
          }))
          
          // حساب التقدم الإجمالي
          setNewDetail(prev => {
            const total = prev.file.reduce((acc, curr) => acc + (curr.progress || 0), 0)
            const avgProgress = Math.round(total / prev.file.length)
            setOverallProgress(avgProgress)
            return prev
          })
        }
      })
      
      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          try {
            const response = JSON.parse(xhr.responseText)
            if (response.file_path) {
              setNewDetail(prev => ({
                ...prev,
                file: prev.file.map(f => 
                  f.file === file ? { ...f, status: 'success', progress: 100 } : f
                )
              }))
              toast.success(`✅ تم رفع ${file.name} بنجاح`, {
                autoClose: 2000
              })
              resolve(response.file_path)
            } else {
              reject(new Error('No file path returned'))
            }
          } catch (e) {
            reject(e)
          }
        } else {
          reject(new Error(`Upload failed with status ${xhr.status}`))
        }
      })
      
      xhr.addEventListener('error', () => {
        setNewDetail(prev => ({
          ...prev,
          file: prev.file.map(f => 
            f.file === file ? { ...f, status: 'error', progress: 0 } : f
          )
        }))
        toast.error(`❌ فشل رفع ${file.name}`)
        reject(new Error('Network error occurred'))
      })
      
      xhr.open('POST', `${API_URL}/course-detail/${detailId}/upload-file`)
      xhr.send(formData)
    })
  }

  // Event Handlers
  const handleOpenPDF = (pdfUrl: string, title: string) => {
    setSelectedPDF({ url: pdfUrl, title })
    setIsPDFModalOpen(true)
  }

  const openVideoModal = (videoUrl: string | null | undefined, title: string, detail: CourseDetail) => {
    if (!videoUrl) {
      toast.error('No link to display')
      return
    }
    
    const videoType = getVideoType(videoUrl)
    const isPDF = getFileExtension(videoUrl) === 'pdf'
    
    if (videoUrl.includes('zoom.us') || videoType === 'file' || isPDF) {
      handleZoomLink(videoUrl, title)
    } else {
      setSelectedVideo({ url: videoUrl, title, detail })
      setIsVideoModalOpen(true)
    }
  }

  const fetchCourseDetails = async () => {
    try {
      const res = await fetch(`${API_URL}/course-detail/index`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filters: { course_id: courseId },
          orderBy: "id",
          orderByDirection: "asc",
          perPage: 100,
          paginate: true,
          delete: false
        })
      })
      const data = await res.json()
      
      if (data.status === 200) {
        setCourseDetails(data.data || [])
        toast.success(`Successfully loaded data ${data.data?.length || 0}`)
      } else {
        toast.error('Error loading data')
      }
    } catch (err) {
      toast.error('Error loading details')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (courseId) {
      fetchCourseDetails()
    }
  }, [courseId])

  const handleEdit = (detail: CourseDetail) => {
    setEditingId(detail.id)
    setEditForm({ 
      title: detail.title || '',
      description: detail.description || '',
      content_type: detail.content_type || null,
      content_link: detail.content_link || '',
      session_time: detail.session_time ? formatTimeForAPI(detail.session_time) : ''
    })
  }

  const handleSave = async (id: number) => {
    setSavingId(id)
    
    try {
      const payload = new FormData()
      payload.append('course_id', courseId)

      if (editForm.title?.trim()) {
        payload.append('title', editForm.title.trim())
      }
      
      if (editForm.description?.trim()) {
        payload.append('description', editForm.description.trim())
      } else if (editForm.description === '') {
        payload.append('description', '')
      }
      
      if (editForm.content_link?.trim()) {
        payload.append('content_link', editForm.content_link.trim())
      } else if (editForm.content_link === '') {
        payload.append('content_link', '')
      }
      
      if (editForm.content_type !== null && editForm.content_type !== undefined) {
        payload.append('content_type', editForm.content_type)
      }
      
      if (editForm.fileToUpload instanceof File) {
        // Check file size
        if (editForm.fileToUpload.size > MAX_FILE_SIZE) {
          toast.error(`File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)} MB limit`)
          setSavingId(null)
          return
        }
        payload.append('file', editForm.fileToUpload)
      }

      const res = await fetch(`${API_URL}/course-detail/update/${id}`, {
        method: 'POST',
        body: payload
      })
      
      const data = await res.json()

      if (data.message === "Course detail updated successfully") {
        toast.success('Updated successfully')
        setEditingId(null)
        setEditForm({})
        setSavingId(null)
        fetchCourseDetails()
      } else {
        setSavingId(null)
        Object.values(data.errors || {}).forEach((error: any) => {
          toast.error(error[0])
        })
      }
    } catch (err) {
      setSavingId(null)
      console.error('Error updating detail:', err)
      toast.error('Error during update')
    }
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditForm({})
    setSavingId(null)
  }

  const handleAddDetail = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const submitBtn = e.currentTarget.querySelector('button[type="submit"]') as HTMLButtonElement
    if (submitBtn) {
      submitBtn.disabled = true
      submitBtn.innerHTML = '<span class="flex items-center gap-2"><div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div> جاري الإضافة...</span>'
    }
    
    try {
      if (!newDetail.title.trim()) {
        toast.error('Title required')
        return
      }
      
      if (newDetail.file.length === 0) {
        toast.error('File required')
        return
      }
      
      // Check file sizes before uploading
      for (const fileItem of newDetail.file) {
        if (fileItem.file.size > MAX_FILE_SIZE) {
          toast.error(`File "${fileItem.file.name}" exceeds ${MAX_FILE_SIZE / (1024 * 1024)} MB limit`)
          if (submitBtn) {
            submitBtn.disabled = false
            submitBtn.innerHTML = '<span class="flex items-center gap-2"><FiPlus class="ml-2" /> إضافة التفصيل</span>'
          }
          return
        }
      }
      
      setUploading(true)
      setOverallProgress(0)
      setUploadedFilePaths([])
      
      // First, create the course detail without file
      const payload = new FormData()
      payload.append('course_id', newDetail.course_id)
      
      if (newDetail.title.trim()) {
        payload.append('title', newDetail.title.trim())
      }
      
      if (newDetail.description?.trim()) {
        payload.append('description', newDetail.description.trim())
      }
      
      if (newDetail.content_link?.trim()) {
        payload.append('content_link', newDetail.content_link.trim())
      }
      
      // Create the detail first
      const createRes = await fetch(`${API_URL}/course-detail`, {
        method: 'POST',
        body: payload
      })
      
      const createData = await createRes.json()
      
      if (createData.message !== "Course detail added successfully") {
        Object.values(createData.errors || {}).forEach((error: any) => {
          toast.error(error[0])
        })
        setUploading(false)
        return
      }
      
      const newDetailId = createData.data?.id || createData.id
      
      if (!newDetailId) {
        toast.error('Could not get detail ID after creation')
        setUploading(false)
        return
      }
      
      // Now upload each file to the specific detail endpoint
      const uploadedPaths: string[] = []
      let hasError = false
      
      for (let i = 0; i < newDetail.file.length; i++) {
        const fileItem = newDetail.file[i]
        toast.info(`Uploading file ${i + 1}/${newDetail.file.length}: ${fileItem.file.name}`)
        
        try {
          const filePath = await uploadFileToServer(fileItem.file, newDetailId)
          uploadedPaths.push(filePath)
          toast.success(`File uploaded: ${fileItem.file.name}`)
        } catch (error) {
          console.error('Upload error:', error)
          toast.error(`Failed to upload: ${fileItem.file.name}`)
          hasError = true
          break
        }
      }
      
      if (hasError) {
        toast.warning('Some files failed to upload. Please check and try again.')
      } else {
        toast.success(`Added successfully with ${uploadedPaths.length} file(s)`)
      }
      
      setUploading(false)
      setShowAddForm(false)
      setNewDetail({
        course_id: courseId || '',
        title: '',
        description: '',
        content_type: 'video',
        content_link: '',
        file: [],
        session_date: '',
        session_time: ''
      })
      setOverallProgress(0)
      setUploadedFilePaths([])
      
      fetchCourseDetails()
      
    } catch (err) {
      console.error('Error adding detail:', err)
      toast.error('Error during adding')
      setUploading(false)
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false
        submitBtn.innerHTML = '<span class="flex items-center gap-2"><FiPlus class="ml-2" /> إضافة التفصيل</span>'
      }
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا التفصيل؟')) return

    try {
      toast.info('جاري حذف التفصيل...', {
        autoClose: 2000
      })

      const res = await fetch(`${API_URL}/course-detail/delete`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          items: [id]
        })
      })
      
      const data = await res.json()

      if (res.ok && data.message === "Item has been deleted successfully") {
        toast.success('تم الحذف بنجاح')
        fetchCourseDetails()
      } else {
        toast.error(data.message || 'فشل في الحذف')
      }
    } catch (err) {
      console.error('خطأ في الحذف:', err)
      toast.error('حدث خطأ أثناء الحذف. حاول مرة أخرى')
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files).map(file => ({
        file,
        preview: URL.createObjectURL(file),
        progress: 0,
        status: 'pending' as const
      }))
      setNewDetail({
        ...newDetail,
        file: [...newDetail.file, ...newFiles]
      })
    }
  }

  const removeFile = (index: number) => {
    const updatedFiles = [...newDetail.file]
    URL.revokeObjectURL(updatedFiles[index].preview)
    updatedFiles.splice(index, 1)
    setNewDetail({
      ...newDetail,
      file: updatedFiles
    })
  }

  const renderContent = (detail: CourseDetail) => {
    const videoType = getVideoType(detail.content_link)
    const isZoom = detail.content_type === 'zoom'
    const hasFile = !!detail.file_path
    const fileExtension = getFileExtension(detail.file_path)
    const isPDF = fileExtension === 'pdf'
    
    return (
      <div className="space-y-4">
        {detail.content_link && videoType !== 'unknown' && !isZoom && videoType !== 'file' && (
          <div className="aspect-video bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl overflow-hidden shadow-lg border border-gray-300">
            {videoType === 'youtube' ? (
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${getYouTubeId(detail.content_link || '')}`}
                title={detail.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : videoType === 'vimeo' ? (
              <iframe
                className="w-full h-full"
                src={`https://player.vimeo.com/video/${getVimeoId(detail.content_link || '')}`}
                title={detail.title}
                frameBorder="0"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video 
                className="w-full h-full"
                controls
                controlsList="nodownload"
                preload="metadata"
              >
                <source src={detail.content_link || ''} type="video/mp4" />
                <source src={detail.content_link || ''} type="video/webm" />
                Your browser does not support the video tag.
              </video>
            )}
          </div>
        )}
        
        {hasFile && detail.file_path && (
          <div className={`bg-gradient-to-r rounded-xl p-4 border transition-all duration-300 ${
            isPDF 
              ? 'from-red-50 to-red-100 border-red-200 hover:border-red-300' 
              : 'from-blue-50 to-blue-100 border-blue-200 hover:border-blue-300'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3 space-x-reverse">
                <div className={`p-2 rounded-lg ${isPDF ? 'bg-red-600' : 'bg-blue-600'}`}>
                  {isPDF ? (
                    <FiBook className="text-white text-xl" />
                  ) : (
                    <FiFileText className="text-white text-xl" />
                  )}
                </div>
                <div>
                  <div className="text-gray-800 font-medium">
                    {isPDF ? 'PDF File' : 'File'}
                  </div>
                  <div className={`text-sm ${isPDF ? 'text-red-600' : 'text-blue-600'}`}>
                    Lessons
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                {isPDF ? (
                  <>
                    <button
                      onClick={() => handleOpenPDF(detail.file_path || '', detail.title)}
                      className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-300 transform hover:scale-105"
                    >
                      <FiEye />
                      Show
                    </button>
                   
                  </>
                ) : (
                  <a
                    href={detail.file_path}
                    download
                    className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-300 transform hover:scale-105"
                  >
                    <FiDownload />
                    Download File
                  </a>
                )}
              </div>
            </div>
            
            <div className="mt-3 pt-3 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
              <span>File Type: {fileExtension.toUpperCase()}</span>
              <span>Size: --</span>
            </div>
          </div>
        )}
        
        {isZoom && detail.content_link && (
          <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-4 border border-purple-200 hover:border-purple-300 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3 space-x-reverse">
                <div className="p-2 bg-purple-600 rounded-lg">
                  <FiLink className="text-white text-xl" />
                </div>
                <div>
                  <div className="text-gray-800 font-medium">Zoom</div>
                  <div className="text-purple-600 text-sm"></div>
                </div>
              </div>
              <button
                onClick={() => handleZoomLink(detail.content_link || '', detail.title)}
                className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-300 transform hover:scale-105"
              >
                <FiExternalLink />
                Open Link
              </button>
            </div>
          </div>
        )}
      </div>
    )
  }

  if (loading) {
    return (
      <Layout>
        <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mb-4"></div>
            <div className="text-gray-600 text-lg">LOADING...</div>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="p-6 bg-gray-50 min-h-screen">
        <ToastContainer 
          position="top-left"
          autoClose={4000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={true}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
          toastClassName="rounded-2xl shadow-lg bg-white border border-gray-200"
          progressClassName="bg-gradient-to-r from-blue-500 to-blue-600"
        />
        
        <div className="mb-6 flex justify-between items-center">
          <Link 
            href="/teacher/courses" 
            className="inline-flex items-center bg-white hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-2xl transition-all duration-300 transform hover:-translate-x-2 shadow-lg hover:shadow-xl border border-gray-200"
          >
            <FiArrowLeft className="ml-2" />
            Return to Lessons
          </Link>

          <button 
            onClick={() => setShowAddForm(true)}
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-2xl flex items-center shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 font-semibold border border-blue-500"
          >
            <FiPlus className="ml-2" />
            Add Detail
          </button>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-lg border border-gray-200">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800">
              SHOW DETAILS LESSONS
            </h1>
            <div className="text-gray-600 bg-gray-100 px-4 py-2 rounded-xl border border-gray-300">
              {courseDetails.length} Items
            </div>
          </div>

          {courseDetails.length === 0 ? (
            <div className="text-center py-16 text-gray-500 bg-gray-50 rounded-2xl border border-gray-200">
              <div className="text-8xl mb-6 opacity-50">📚</div>
              <p className="text-2xl mb-4">No Data</p>
              <p className="text-lg text-gray-400">Add Data List</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courseDetails.map((detail) => (
                <div 
                  key={detail.id} 
                  className="bg-white rounded-2xl p-5 hover:bg-gray-50 transition-all duration-500 transform hover:-translate-y-2 shadow-lg hover:shadow-2xl border border-gray-200 group"
                >
                  {editingId === detail.id ? (
                    <div className="space-y-4">
                      <input
                        type="text"
                        value={editForm.title || ''}
                        onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                        className="w-full bg-gray-50 border-2 border-gray-300 rounded-xl p-3 text-gray-800 focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
                        placeholder="Address Title"
                      />
                      
                      <textarea
                        value={editForm.description || ''}
                        onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                        rows={3}
                        className="w-full bg-gray-50 border-2 border-gray-300 rounded-xl p-3 text-gray-800 focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
                        placeholder="Description (optional)"
                      />
                      
                      <input
                        type="url"
                        value={editForm.content_link || ''}
                        onChange={(e) => setEditForm({...editForm, content_link: e.target.value})}
                        className="w-full bg-gray-50 border-2 border-gray-300 rounded-xl p-3 text-gray-800 focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
                        placeholder="Content Link (optional)"
                      />
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Upload New File
                        </label>
                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 hover:border-gray-400 transition-all">
                          <input
                            type="file"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                if (e.target.files[0].size > MAX_FILE_SIZE) {
                                  toast.error(`File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)} MB limit`)
                                  return
                                }
                                setEditForm({
                                  ...editForm,
                                  fileToUpload: e.target.files[0]
                                })
                              }
                            }}
                            className="w-full bg-white rounded-xl p-2 text-gray-800"
                            accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,.rar"
                          />
                          <p className="text-xs text-gray-500 mt-2">
                            Supported formats: PDF, DOC, PPT, XLS, ZIP, RAR (Max {MAX_FILE_SIZE / (1024 * 1024)} MB)
                          </p>
                        </div>
                        
                        {detail.file_path && !editForm.fileToUpload && (
                          <div className="mt-2 bg-green-50 border border-green-200 rounded-lg p-3">
                            <div className="flex items-center gap-2">
                              <FiFileText className="text-green-600" />
                              <span className="text-sm text-gray-700">File:</span>
                              <a 
                                href={detail.file_path} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-700 text-sm"
                              >
                                {detail.file_path?.split('/').pop()}
                              </a>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => handleSave(detail.id)}
                          disabled={savingId === detail.id}
                          className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-3 rounded-xl flex items-center justify-center transition-all duration-300 transform hover:-translate-y-1 shadow-lg border border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                        >
                          {savingId === detail.id ? (
                            <span className="flex items-center gap-2">
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                              Saving...
                            </span>
                          ) : (
                            <span className="flex items-center gap-2">
                              <FiSave className="ml-2" />
                              Save
                            </span>
                          )}
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-3 rounded-xl transition-all duration-300 shadow-lg border border-gray-300"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="text-lg font-semibold text-gray-800 group-hover:text-blue-600 transition-colors duration-300">
                          {detail.title}
                        </h3>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleDelete(detail.id)}
                            className="text-red-600 hover:text-red-700 transition-all duration-300 transform hover:scale-110 bg-red-50 p-2 rounded-xl border border-red-200"
                            title="Delete Detail"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </div>
                      
                      <p className="text-gray-600 text-sm mb-4 line-clamp-3 leading-relaxed">
                        {detail.description}
                      </p>
                      
                      <div className="flex items-center justify-between text-sm mb-4">
                        {detail.content_type === 'zoom' && detail.session_date && (
                          <div className="flex items-center text-yellow-700 bg-yellow-50 px-3 py-1 rounded-xl border border-yellow-200">
                            <FiCalendar className="ml-1" />
                            <span className="mx-1">{detail.session_date}</span>
                            {detail.session_time && (
                              <>
                                <FiClock className="mx-1" />
                                <span>{formatTimeForAPI(detail.session_time)}</span>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                      
                      {renderContent(detail)}
                      
                      {detail.content_link && !detail.content_link.includes('zoom.us') && getVideoType(detail.content_link) !== 'file' && getFileExtension(detail.content_link) !== 'pdf' && (
                        <button
                          onClick={() => openVideoModal(detail.content_link, detail.title, detail)}
                          className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white py-3 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 transform hover:-translate-y-1 shadow-lg hover:shadow-xl mt-3 border border-red-500"
                        >
                          <FiPlay />
                          Show Video
                        </button>
                      )}
                      
                      {(detail.content_link?.includes('zoom.us') || getVideoType(detail.content_link) === 'file' || getFileExtension(detail.content_link) === 'pdf') && (
                        <button
                          onClick={() => openVideoModal(detail.content_link, detail.title, detail)}
                          className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white py-3 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 transform hover:-translate-y-1 shadow-lg hover:shadow-xl mt-3 border border-green-500"
                        >
                          <FiExternalLink />
                          Open Link
                        </button>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {showAddForm && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fadeIn">
            <div className="bg-white rounded-2xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 animate-scaleIn">
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
                <h2 className="text-2xl font-bold text-gray-800">Add New Detail</h2>
                <button 
                  onClick={() => setShowAddForm(false)} 
                  className="text-gray-500 hover:text-gray-700 transition-all duration-300 transform hover:rotate-90 p-2 rounded-full hover:bg-gray-100"
                >
                  <FiX size={24} />
                </button>
              </div>

              <form onSubmit={handleAddDetail} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <span className="text-red-500 ml-1">*</span>
                    Title
                  </label>
                  <input
                    type="text"
                    value={newDetail.title}
                    onChange={(e) => setNewDetail({...newDetail, title: e.target.value})}
                    className="w-full bg-gray-50 border-2 border-gray-300 rounded-xl p-3 text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
                    placeholder="Title (required)"
                    required
                    disabled={uploading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description (optional)
                  </label>
                  <textarea
                    value={newDetail.description}
                    onChange={(e) => setNewDetail({...newDetail, description: e.target.value})}
                    rows={3}
                    className="w-full bg-gray-50 border-2 border-gray-300 rounded-xl p-3 text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
                    placeholder="Description (optional)"
                    disabled={uploading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Content Link (optional)
                  </label>
                  <input
                    type="url"
                    value={newDetail.content_link}
                    onChange={(e) => setNewDetail({...newDetail, content_link: e.target.value})}
                    className="w-full bg-gray-50 border-2 border-gray-300 rounded-xl p-3 text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
                    placeholder="https://example.com (optional)"
                    disabled={uploading}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    You can add a video link from YouTube or Vimeo or any platform (optional)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <span className="text-red-500 ml-1">*</span>
                    Upload File
                  </label>
                  <div className={`border-2 border-dashed rounded-xl p-6 transition-all ${
                    newDetail.file.length > 0 
                      ? 'border-green-500 bg-green-50' 
                      : 'border-gray-300 hover:border-gray-400 bg-gray-50'
                  }`}>
                    <div className="text-center mb-4">
                      <div className="mx-auto w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mb-3">
                        <FiFileText className="text-blue-600 text-xl" />
                      </div>
                      <p className="text-gray-700 font-medium mb-1">Drag and drop your file here</p>
                      <p className="text-gray-500 text-sm">Or click to select from your device</p>
                      <p className="text-xs text-gray-400 mt-2">
                        Supports: PDF, DOC, DOCX, PPT, XLS, ZIP (Max {MAX_FILE_SIZE / (1024 * 1024)} MB)
                      </p>
                    </div>
                    
                    <input
                      type="file"
                      onChange={handleFileChange}
                      className="w-full bg-white rounded-xl p-2 text-gray-800"
                      accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,.rar"
                      required={newDetail.file.length === 0}
                      disabled={uploading}
                    />
                    
                    {newDetail.file.length > 0 && (
                      <div className="mt-6">
                        <p className="text-sm text-gray-600 mb-3 font-medium">Selected Files:</p>
                        {newDetail.file.map((file, index) => (
                          <div key={index} className="flex flex-col gap-2 mb-3">
                            <div className="flex justify-between items-center bg-white p-4 rounded-lg border border-gray-300 shadow-sm">
                              <div className="flex items-center gap-3 flex-1">
                                <div className={`p-2 rounded-lg ${
                                  getFileExtension(file.file.name) === 'pdf' 
                                    ? 'bg-red-100 text-red-600' 
                                    : 'bg-blue-100 text-blue-600'
                                }`}>
                                  {getFileExtension(file.file.name) === 'pdf' ? (
                                    <FiBook size={20} />
                                  ) : (
                                    <FiFileText size={20} />
                                  )}
                                </div>
                                <div className="flex-1">
                                  <div className="flex justify-between items-center">
                                    <span className="text-gray-800 font-medium block">{file.file.name}</span>
                                    <span className="text-gray-500 text-xs">
                                      {(file.file.size / 1024 / 1024).toFixed(2)} MB
                                    </span>
                                  </div>
                                  
                                  {file.status === 'uploading' && (
                                    <div className="mt-2">
                                      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                                        <div 
                                          className="bg-gradient-to-r from-blue-500 to-blue-600 h-full transition-all duration-300 rounded-full"
                                          style={{ width: `${file.progress || 0}%` }}
                                        />
                                      </div>
                                      <div className="flex justify-between text-xs mt-1">
                                        <span className="text-blue-600">{file.progress}%</span>
                                        <span className="text-gray-500">
                                          {file.speed && `${file.speed} MB/s`}
                                          {file.remainingTime && ` • ${file.remainingTime} ثانية`}
                                        </span>
                                      </div>
                                    </div>
                                  )}
                                  
                                  {file.status === 'success' && (
                                    <div className="mt-1 text-green-600 text-xs flex items-center gap-1">
                                      <span>✓</span> تم الرفع بنجاح
                                    </div>
                                  )}
                                  
                                  {file.status === 'error' && (
                                    <div className="mt-1 text-red-600 text-xs flex items-center gap-1">
                                      <span>✗</span> فشل الرفع
                                    </div>
                                  )}
                                </div>
                              </div>
                              
                              {!uploading && file.status !== 'uploading' && (
                                <button 
                                  type="button" 
                                  onClick={() => removeFile(index)}
                                  className="text-red-600 hover:text-red-700 transition-all duration-300 transform hover:scale-110 bg-red-50 p-2 rounded-lg"
                                >
                                  <FiX size={16} />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                        
                        <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
                          <span className="text-sm text-gray-600">
                            {newDetail.file.length} File(s)
                          </span>
                          <span className="text-sm text-green-600 font-medium">
                            ✓ File(s) selected
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {newDetail.file.length === 0 && !uploading && (
                    <p className="text-xs text-red-500 mt-2">
                      ⚠️ Please upload at least one file (Max {MAX_FILE_SIZE / (1024 * 1024)} MB).
                    </p>
                  )}
                  
                  {uploading && (
                    <div className="mt-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-gray-600">جاري رفع الملفات...</span>
                        <span className="text-sm font-medium text-blue-600">{overallProgress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                        <div 
                          className="bg-gradient-to-r from-blue-500 to-blue-600 h-full transition-all duration-300 rounded-full"
                          style={{ width: `${overallProgress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-4 pt-6 justify-end border-t border-gray-200">
                  <button
                    type="submit"
                    className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-xl flex items-center transition-all duration-300 transform hover:-translate-y-1 shadow-lg hover:shadow-xl font-semibold border border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:hover:shadow-lg"
                    disabled={uploading || newDetail.title.trim() === '' || newDetail.file.length === 0}
                    id="submit-btn"
                  >
                    {uploading ? (
                      <span className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        جاري الرفع...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <FiUpload className="ml-2" />
                        إضافة التفصيل
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (uploading) {
                        toast.warning('الرجاء الانتظار حتى اكتمال الرفع')
                        return
                      }
                      if (newDetail.file.length === 0 || window.confirm('هل أنت متأكد من الإلغاء؟ سيتم فقدان جميع البيانات المدخلة.')) {
                        setShowAddForm(false)
                      }
                    }}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-3 rounded-xl transition-all duration-300 shadow-lg border border-gray-300"
                    disabled={uploading}
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {selectedVideo && (
          <VideoModal
            isOpen={isVideoModalOpen}
            onClose={() => setIsVideoModalOpen(false)}
            videoUrl={selectedVideo.url}
            title={selectedVideo.title}
            detail={selectedVideo.detail}
          />
        )}

        <PDFModal
          isOpen={isPDFModalOpen}
          onClose={() => setIsPDFModalOpen(false)}
          pdfUrl={selectedPDF?.url || ''}
          title={selectedPDF?.title || ''}
        />
      </div>

      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from { 
            opacity: 0;
            transform: scale(0.8);
          }
          to { 
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        .animate-scaleIn {
          animation: scaleIn 0.3s ease-out;
        }
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </Layout>
  )
}