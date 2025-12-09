'use client'
import React, { useState, useEffect } from 'react'
import { FiEdit, FiTrash2, FiEye, FiPlus, FiSearch, FiVideo, FiFileText, FiDollarSign, FiUsers, FiBook, FiFilter, FiChevronDown, FiChevronUp, FiX, FiImage, FiFile, FiDownload } from 'react-icons/fi'
import { ToastContainer, toast } from 'react-toastify'
import Layout from '@/components/Layoutteacher'
import Cookies from 'js-cookie'
import Link from 'next/link'
import {useTeacherAuth} from '@/contexts/teacherAuthContext'

interface Course {
  id: number
  title: string
  description: string
  type: string
  price: string
  discount: string
  original_price: string
  image: string
  file_path: string | null
  views_count: number
  subscribers_count: number
  active: boolean
  content_link: string
  intro_video_url: string
  what_you_will_learn: string
  semester: string
  currency: string
  
  curriculum: {
    id: number
    name: string
    image?: string
  } | null
  teacher: {
    id: number
    name: string
    image: string
  }
  stage: {
    id: number
    name: string
  }
  subject: {
    id: number
    name: string
  }
  country: {
    id: number
    name: string
  }
  created_at: string
}

declare global {
  interface Error {
    errors?: { [key: string]: string[] };
  }
}

type UpdateCoursePayload = {
  title: string
  description: string
  stage_id: string
  subject_id: string
  country_id: string
  curriculum_id: string
  price: string
  discount: string
  original_price: string
  what_you_will_learn: string
  image?: File | null
  file?: File | null
  semester: string
}

interface Stage {
  id: number
  name: string
}

interface Subject {
  id: number
  name: string
}

interface Country {
  id: number
  name: string
}

interface Curriculum {
  id: number
  name: string
  image?: string
  active: boolean
}

const CourseModal = ({
  course,
  isOpen,
  onClose,
  onUpdate,
  stages,
  subjects,
  countries,
  curriculums
}: {
  course: Course | null
  isOpen: boolean
  onClose: () => void
  onUpdate: (courseId: number, data: UpdateCoursePayload) => Promise<void>
  stages: Stage[]
  subjects: Subject[]
  countries: Country[]
  curriculums: Curriculum[]
}) => {
  const [formData, setFormData] = useState<UpdateCoursePayload>({
    title: '',
    description: '',
    stage_id: '',
    subject_id: '',
    country_id: '',
    curriculum_id: '',
    price: '',
    discount: '',
    original_price: '',
    what_you_will_learn: '',
    image: null,
    file: null,
    semester: 'one',
  })

  const [errors, setErrors] = useState<{ [key: string]: string[] }>({})
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  useEffect(() => {
    if (course) {
      setFormData({
        title: course.title || '',
        description: course.description || '',
        stage_id: course.stage?.id?.toString() || '',
        subject_id: course.subject?.id?.toString() || '',
        country_id: course.country?.id?.toString() || '',
        curriculum_id: course.curriculum?.id?.toString() || '',
        price: course.price || '',
        semester: course.semester || '',
        discount: course.discount || '',
        original_price: course.original_price || '',
        what_you_will_learn: course.what_you_will_learn || '',
        image: null,
        file: null
      })
      setErrors({})
      setImagePreview(course.image || null)
      setSelectedFile(null)
    }
  }, [course])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setFormData(prev => ({
        ...prev,
        image: file
      }))
      
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setFormData(prev => ({
        ...prev,
        file: file
      }))
      setSelectedFile(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!course) return

    setErrors({})

    try {
      await onUpdate(course.id, formData)
      onClose()
    } 
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    catch (err: any) {
      if (err?.errors) {
        setErrors(err.errors)
        toast.error('هناك بعض الأخطاء في البيانات')
      } else {
        toast.error(err.message || 'حدث خطأ أثناء التحديث')
      }
    }
  }

  // دالة للحصول على الأيقونة المناسبة لنوع الملف
  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase()
    
    switch(extension) {
      case 'pdf':
        return <FiFileText size={24} className="text-red-500" />
      case 'doc':
      case 'docx':
        return <FiFileText size={24} className="text-blue-500" />
      case 'xls':
      case 'xlsx':
        return <FiFileText size={24} className="text-green-500" />
      case 'ppt':
      case 'pptx':
        return <FiFileText size={24} className="text-orange-500" />
      case 'zip':
      case 'rar':
      case '7z':
        return <FiFile size={24} className="text-purple-500" />
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
      case 'bmp':
        return <FiImage size={24} className="text-pink-500" />
      default:
        return <FiFile size={24} className="text-gray-500" />
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800">تعديل الكورس</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <FiX size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">عنوان الكورس *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                required
              />
              {errors.title && (
                <p className="text-red-500 text-sm mt-1">{errors.title.join(', ')}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">السعر الأصلي *</label>
              <input
                type="number"
                name="original_price"
                value={formData.original_price}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                required
                min="0"
                step="0.01"
              />
              {errors.original_price && (
                <p className="text-red-500 text-sm mt-1">{errors.original_price.join(', ')}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">السعر الحالي *</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                required
                min="0"
                step="0.01"
              />
              {errors.price && (
                <p className="text-red-500 text-sm mt-1">{errors.price.join(', ')}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">الخصم (%) *</label>
              <input
                type="number"
                name="discount"
                value={formData.discount}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                required
                min="0"
                max="100"
              />
              {errors.discount && (
                <p className="text-red-500 text-sm mt-1">{errors.discount.join(', ')}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">الترم الدراسي *</label>
              <select
                name="semester"
                value={formData.semester}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                required
              >
                <option value="one">الفصل الدراسي الأول</option>
                <option value="two">الفصل الدراسي الثاني</option>
              </select>
              {errors.semester && (
                <p className="text-red-500 text-sm mt-1">{errors.semester.join(', ')}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">المرحلة *</label>
              <select
                name="stage_id"
                value={formData.stage_id}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                required
              >
                <option value="">اختر المرحلة</option>
                {stages.map((stage) => (
                  <option key={stage.id} value={stage.id}>
                    {stage.name}
                  </option>
                ))}
              </select>
              {errors.stage_id && (
                <p className="text-red-500 text-sm mt-1">{errors.stage_id.join(', ')}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">المادة *</label>
              <select
                name="subject_id"
                value={formData.subject_id}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                required
              >
                <option value="">اختر المادة</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
              {errors.subject_id && (
                <p className="text-red-500 text-sm mt-1">{errors.subject_id.join(', ')}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">البلد *</label>
              <select
                name="country_id"
                value={formData.country_id}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                required
              >
                <option value="">اختر البلد</option>
                {countries.map((country) => (
                  <option key={country.id} value={country.id}>
                    {country.name}
                  </option>
                ))}
              </select>
              {errors.country_id && (
                <p className="text-red-500 text-sm mt-1">{errors.country_id.join(', ')}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">المنهج الدراسي</label>
              <select
                name="curriculum_id"
                value={formData.curriculum_id}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              >
                <option value="">اختر المنهج (اختياري)</option>
                {curriculums.map((curriculum) => (
                  <option key={curriculum.id} value={curriculum.id}>
                    {curriculum.name}
                  </option>
                ))}
              </select>
              {errors.curriculum_id && (
                <p className="text-red-500 text-sm mt-1">{errors.curriculum_id.join(', ')}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2 text-gray-700">الوصف *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full bg-white border border-gray-300 rounded-lg p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                required
              />
              {errors.description && (
                <p className="text-red-500 text-sm mt-1">{errors.description.join(', ')}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2 text-gray-700">ماذا سوف تتعلم</label>
              <textarea
                name="what_you_will_learn"
                value={formData.what_you_will_learn}
                onChange={handleChange}
                rows={3}
                className="w-full bg-white border border-gray-300 rounded-lg p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="اكتب ما سيتعلمه الطلاب في هذا الكورس..."
              />
              {errors.what_you_will_learn && (
                <p className="text-red-500 text-sm mt-1">{errors.what_you_will_learn.join(', ')}</p>
              )}
            </div>

            {/* صورة الكورس */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2 text-gray-700">صورة الكورس</label>
              <div className="flex flex-col md:flex-row items-start gap-6">
                <div className="flex-1">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-blue-400 transition-colors duration-200">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                      id="course-image-input"
                    />
                    <label htmlFor="course-image-input" className="cursor-pointer block">
                      <div className="text-center">
                        <p className="text-gray-600 text-sm">انقر لرفع صورة جديدة</p>
                        <p className="text-xs text-gray-500 mt-1">PNG, JPG, JPEG - الحد الأقصى 10MB</p>
                      </div>
                    </label>
                  </div>
                </div>
                
                <div className="md:w-1/3">
                  <p className="text-sm font-medium mb-2 text-gray-700">المعاينة:</p>
                  {imagePreview ? (
                    <div className="relative">
                      <img 
                        src={imagePreview} 
                        alt="معاينة الصورة" 
                        className="w-full h-40 object-cover rounded-lg border border-gray-300"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, image: null }))
                          setImagePreview(null)
                        }}
                        className="absolute top-2 left-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors"
                      >
                        <FiX size={14} />
                      </button>
                    </div>
                  ) : course?.image ? (
                    <div className="relative">
                      <img 
                        src={course.image} 
                        alt="الصورة الحالية" 
                        className="w-full h-40 object-cover rounded-lg border border-gray-300"
                      />
                      <p className="text-xs text-gray-500 mt-1 text-center">الصورة الحالية</p>
                    </div>
                  ) : (
                    <div className="w-full h-40 bg-gray-100 rounded-lg border border-gray-300 flex items-center justify-center">
                      <FiImage className="text-3xl text-gray-400" />
                    </div>
                  )}
                </div>
              </div>
              {errors.image && (
                <p className="text-red-500 text-sm mt-1">{errors.image.join(', ')}</p>
              )}
            </div>

            {/* ملف الكورس */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2 text-gray-700">ملف الكورس</label>
              <div className="flex flex-col md:flex-row items-start gap-6">
                <div className="flex-1">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-blue-400 transition-colors duration-200">
                    <input
                      type="file"
                      onChange={handleFileChange}
                      className="hidden"
                      id="course-file-input"
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.txt"
                    />
                    <label htmlFor="course-file-input" className="cursor-pointer block">
                      <div className="text-center">
                        <p className="text-gray-600 text-sm">انقر لرفع ملف جديد</p>
                        <p className="text-xs text-gray-500 mt-1">PDF, Word, Excel, PowerPoint, ZIP</p>
                      </div>
                    </label>
                  </div>
                </div>
                
                <div className="md:w-1/3">
                  <p className="text-sm font-medium mb-2 text-gray-700">الملف الحالي:</p>
                  {selectedFile ? (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-2">
                        {getFileIcon(selectedFile.name)}
                        <div className="flex-1">
                          <p className="font-medium text-gray-800 text-sm truncate">{selectedFile.name}</p>
                          <p className="text-xs text-gray-500">
                            {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, file: null }))
                          setSelectedFile(null)
                        }}
                        className="text-red-600 hover:text-red-700 text-sm transition-colors flex items-center gap-1"
                      >
                        <FiTrash2 size={14} />
                        إزالة الملف
                      </button>
                    </div>
                  ) : course?.file_path ? (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-2">
                        {getFileIcon(course.file_path)}
                        <div className="flex-1">
                          <p className="font-medium text-gray-800 text-sm">ملف الكورس الحالي</p>
                          <p className="text-xs text-gray-500">تم رفعه مسبقاً</p>
                        </div>
                      </div>
                      <a
                        href={course.file_path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700 text-sm transition-colors flex items-center gap-1"
                      >
                        <FiDownload size={14} />
                        تنزيل الملف
                      </a>
                    </div>
                  ) : (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
                      <FiFile className="text-2xl text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">لا يوجد ملف مرفوع</p>
                    </div>
                  )}
                </div>
              </div>
              {errors.file && (
                <p className="text-red-500 text-sm mt-1">{errors.file.join(', ')}</p>
              )}
            </div>
          </div>

          <div className="flex gap-4 pt-6 border-t border-gray-200">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-medium transition-colors flex items-center gap-2"
            >
              <FiEdit />
              حفظ التغييرات
            </button>
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-8 py-3 rounded-xl font-medium transition-colors"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [stages, setStages] = useState<Stage[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [countries, setCountries] = useState<Country[]>([])
  const [curriculums, setCurriculums] = useState<Curriculum[]>([])
  const [loading, setLoading] = useState(true)

  const { user } = useTeacherAuth()
  const [viewMode, setViewMode] = useState<'card' | 'table'>('table')
  const [searchTerm, setSearchTerm] = useState('')
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    stage: '',
    subject: '',
    country: '',
    curriculum: '',
    type: '',
    minPrice: '',
    maxPrice: '',
    minSubscribers: '',
    maxSubscribers: ''
  })

  const API_URL = '/api'

  // دالة للحصول على الأيقونة المناسبة لنوع الملف
  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase()
    
    switch(extension) {
      case 'pdf':
        return <FiFileText size={20} className="text-red-500" />
      case 'doc':
      case 'docx':
        return <FiFileText size={20} className="text-blue-500" />
      case 'xls':
      case 'xlsx':
        return <FiFileText size={20} className="text-green-500" />
      case 'ppt':
      case 'pptx':
        return <FiFileText size={20} className="text-orange-500" />
      case 'zip':
      case 'rar':
      case '7z':
        return <FiFile size={20} className="text-purple-500" />
      default:
        return <FiFile size={20} className="text-gray-500" />
    }
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const fetchData = async (endpoint: string, body: any = {}) => {
    try {
      const res = await fetch(`${API_URL}/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...body,
          filters: {},
          orderBy: "id",
          orderByDirection: "asc",
          perPage: 100,
          paginate: true,
          delete: false
        }),
      });

      const data = await res.json();
      if (data.status === 200) {
        return data.data || [];
      } else {
        throw new Error(data.message || "فشل في جلب البيانات");
      }
    } catch (err) {
      toast.error("حدث خطأ أثناء جلب البيانات");
      return [];
    }
  };

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [stagesData, countriesData, subjectsData, curriculumsData] = await Promise.all([
        fetchData("stage/index"),
        fetchData("country/index"),
        fetchData("subject/index"),
        fetchData("curriculum/index"),
      ]);

      return { 
        stages: stagesData, 
        countries: countriesData, 
        subjects: subjectsData,
        curriculums: curriculumsData 
      };
    } catch (err) {
      toast.error("تعذر تحميل البيانات");
      return { stages: [], countries: [], subjects: [], curriculums: [] };
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      const { stages, countries, subjects, curriculums } = await fetchAllData();
      setStages(stages);
      setCountries(countries);
      setSubjects(subjects);
      setCurriculums(curriculums);
    };
    load();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await fetch(`${API_URL}/course/index`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filters: { "teacher_id": user?.id || '' },
          orderBy: "id",
          orderByDirection: "asc",
          perPage: 100,
          paginate: true,
          delete: false
        })
      })
      const data = await res.json()
      if (data.status === 200) {
        setCourses(data.data || [])
      }
    } catch (err) {
      toast.error('حدث خطأ في تحميل الكورسات')
    } finally {
      setLoading(false)
    }
  }

  const updateCourse = async (courseId: number, formData: UpdateCoursePayload) => {
    try {
      const payload = new FormData()
      Object.keys(formData).forEach(key => {
        const value = formData[key as keyof UpdateCoursePayload]
        if (value !== null && value !== undefined && value !== '') {
          if (value instanceof File) {
            payload.append(key, value)
          } else {
            payload.append(key, value.toString())
          }
        }
      })
      
      const token = Cookies.get('teacher_token')
      if (!token) {
        toast.error('يرجى تسجيل الدخول أولاً')
        return
      }
      
      const res = await fetch(`${API_URL}/course/update/${courseId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: payload
      })
      
      const data = await res.json()
      
      if (!res.ok) {
        if (data.errors) {
          const error = new Error(data.message || 'فشل في التحديث')
          error.errors = data.errors
          throw error
        }
        throw new Error(data.message || 'فشل في التحديث')
      }
      
      if (data.status === 200 || data.success) {
        toast.success('تم التحديث بنجاح')
        fetchCourses()
        setIsModalOpen(false)
        return
      }
      
      throw new Error(data.message || 'فشل في التحديث')
    } catch (err) {
      throw err
    }
  }

  useEffect(() => {
    fetchCourses()
  }, [])

  const filteredCourses = courses.filter(course => {
    const matchesSearch = 
      course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.subject.name.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStage = !filters.stage || course.stage.id.toString() === filters.stage
    const matchesSubject = !filters.subject || course.subject.id.toString() === filters.subject
    const matchesCountry = !filters.country || course.country.id.toString() === filters.country
    const matchesCurriculum = !filters.curriculum || (course.curriculum?.id?.toString() === filters.curriculum)
    const matchesType = !filters.type || course.type === filters.type
    const matchesMinPrice = !filters.minPrice || parseFloat(course.price) >= parseFloat(filters.minPrice)
    const matchesMaxPrice = !filters.maxPrice || parseFloat(course.price) <= parseFloat(filters.maxPrice)
    const matchesMinSubscribers = !filters.minSubscribers || course.subscribers_count >= parseInt(filters.minSubscribers)
    const matchesMaxSubscribers = !filters.maxSubscribers || course.subscribers_count <= parseInt(filters.maxSubscribers)
    
    return matchesSearch && matchesStage && matchesSubject && matchesCountry && 
           matchesCurriculum && matchesType && matchesMinPrice && matchesMaxPrice && 
           matchesMinSubscribers && matchesMaxSubscribers
  })

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const resetFilters = () => {
    setFilters({
      stage: '',
      subject: '',
      country: '',
      curriculum: '',
      type: '',
      minPrice: '',
      maxPrice: '',
      minSubscribers: '',
      maxSubscribers: ''
    })
  }

  const hasActiveFilters = Object.values(filters).some(value => value !== '')

  const handleDeleteCourse = async (courseId: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا الكورس؟')) return

    try {
      const token = Cookies.get('teacher_token')
      if (!token) {
        toast.error('يرجى تسجيل الدخول أولاً')
        return
      }

      const res = await fetch(`${API_URL}/course/delete`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: [courseId]
        })
      })

      const data = await res.json()

      if (res.ok && (data.status === 200 || data.message?.includes("success"))) {
        toast.success('تم حذف الكورس بنجاح')
        fetchCourses()
      } else {
        toast.error(data.message || 'فشل في حذف الكورس')
      }
    } catch (err) {
      toast.error('حدث خطأ أثناء الحذف')
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="p-6 bg-white min-h-screen flex items-center justify-center">
          <div className="text-gray-600">جار التحميل...</div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="p-6 bg-gray-50 min-h-screen">
        <ToastContainer />
        
        {/* Header Section */}
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-gray-200">
          <div className="flex flex-wrap justify-between items-center gap-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">إدارة الكورسات</h1>
              <p className="text-gray-600">إدارة وعرض جميع الكورسات الخاصة بك</p>
            </div>
            
            <div className="flex gap-4 flex-wrap">
              <div className="relative">
                <FiSearch className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="ابحث عن كورس، معلم، أو مادة..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-white border border-gray-300 text-gray-800 p-3 rounded-xl pl-12 w-80 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                />
              </div>
              
              <button 
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 py-3 rounded-xl flex items-center gap-2 transition-all ${
                  showFilters 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'bg-white text-gray-700 border border-gray-300 hover:border-blue-500'
                }`}
              >
                <FiFilter /> 
                فلاتر
                {hasActiveFilters && (
                  <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </button>
              
              <div className="flex bg-gray-100 rounded-xl p-1 border border-gray-300">
                <button
                  onClick={() => setViewMode('card')}
                  className={`p-2 rounded-lg flex items-center gap-2 transition-all ${
                    viewMode === 'card' 
                      ? 'bg-blue-600 text-white shadow-sm' 
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <FiImage size={16} />
                  Card
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`p-2 rounded-lg flex items-center gap-2 transition-all ${
                    viewMode === 'table' 
                      ? 'bg-blue-600 text-white shadow-sm' 
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <FiFileText size={16} />
                  Table
                </button>
              </div>

              <Link href="/teacher/courses/create">
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-colors flex items-center gap-2">
                  <FiPlus />
                  إنشاء كورس جديد
                </button>
              </Link>
            </div>
          </div>
        </div>

        {/* Filters Section */}
        {showFilters && (
          <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-gray-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">فلاتر البحث</h2>
              <div className="flex gap-3">
                {hasActiveFilters && (
                  <button 
                    onClick={resetFilters}
                    className="text-sm text-gray-600 hover:text-gray-800 flex items-center gap-1 transition-colors"
                  >
                    <FiX size={16} />
                    إعادة الضبط
                  </button>
                )}
                <button 
                  onClick={() => setShowFilters(false)}
                  className="text-gray-500 hover:text-gray-700 transition-colors p-1"
                >
                  <FiX size={20} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">المرحلة الدراسية</label>
                <select
                  value={filters.stage}
                  onChange={(e) => handleFilterChange('stage', e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                >
                  <option value="">جميع المراحل</option>
                  {stages.map(stage => (
                    <option key={stage.id} value={stage.id}>{stage.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">المادة</label>
                <select
                  value={filters.subject}
                  onChange={(e) => handleFilterChange('subject', e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                >
                  <option value="">جميع المواد</option>
                  {subjects.map(subject => (
                    <option key={subject.id} value={subject.id}>{subject.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">البلد</label>
                <select
                  value={filters.country}
                  onChange={(e) => handleFilterChange('country', e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                >
                  <option value="">جميع البلدان</option>
                  {countries.map(country => (
                    <option key={country.id} value={country.id}>{country.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">المنهج الدراسي</label>
                <select
                  value={filters.curriculum}
                  onChange={(e) => handleFilterChange('curriculum', e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                >
                  <option value="">جميع المناهج</option>
                  {curriculums.map(curriculum => (
                    <option key={curriculum.id} value={curriculum.id}>{curriculum.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">نوع الكورس</label>
                <select
                  value={filters.type}
                  onChange={(e) => handleFilterChange('type', e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                >
                  <option value="">جميع الأنواع</option>
                  <option value="online">اونلاين</option>
                  <option value="recorded">مسجل</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">أقل سعر</label>
                <input
                  type="number"
                  value={filters.minPrice}
                  onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  placeholder="0"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">أعلى سعر</label>
                <input
                  type="number"
                  value={filters.maxPrice}
                  onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  placeholder="أي سعر"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">أقل عدد مشتركين</label>
                <input
                  type="number"
                  value={filters.minSubscribers}
                  onChange={(e) => handleFilterChange('minSubscribers', e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  placeholder="0"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">أعلى عدد مشتركين</label>
                <input
                  type="number"
                  value={filters.maxSubscribers}
                  onChange={(e) => handleFilterChange('maxSubscribers', e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl p-3 text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  placeholder="أي عدد"
                  min="0"
                />
              </div>
            </div>
          </div>
        )}

        {/* Courses Content */}
        {filteredCourses.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-200">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <FiBook size={40} className="text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">لا توجد كورسات</h3>
              <p className="text-gray-600 mb-6">لم تقم بإنشاء أي كورسات بعد أو لا توجد كورسات تطابق معايير البحث</p>
              <Link href="/teacher/courses/create">
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-colors flex items-center gap-2 mx-auto">
                  <FiPlus />
                  إنشاء كورس جديد
                </button>
              </Link>
            </div>
          </div>
        ) : viewMode === 'card' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCourses.map((course) => (
              <div key={course.id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-200">
                <div className="relative">
                  <img 
                    src={course.image} 
                    alt={course.title} 
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-3 left-3 flex flex-col gap-1">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      course.type === 'online' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {course.type === 'online' ? 'اونلاين' : 'مسجل'}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      course.semester === 'one' 
                        ? 'bg-purple-100 text-purple-800' 
                        : 'bg-pink-100 text-pink-800'
                    }`}>
                      {course.semester === 'one' ? 'الفصل الأول' : 'الفصل الثاني'}
                    </span>
                  </div>
                </div>
                
                <div className="p-5">
                  <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-1">{course.title}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.description}</p>
                  
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-yellow-600 font-semibold">
                        <FiDollarSign />
                        <span className="mr-1">{course.price} {course.currency}</span>
                        {course.discount && (
                          <span className="text-sm text-gray-500 line-through mr-2">{course.original_price}</span>
                        )}
                      </div>
                      {course.discount && (
                        <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded">
                          {course.discount}% خصم
                        </span>
                      )}
                    </div>

                    {/* ملف الكورس */}
                    {course.file_path && (
                      <div className="flex items-center justify-between bg-blue-50 border border-blue-100 rounded-lg p-2">
                        <div className="flex items-center gap-2">
                          {getFileIcon(course.file_path)}
                          <span className="text-xs text-gray-700 truncate max-w-[120px]">
                            ملف الكورس
                          </span>
                        </div>
                        <a
                          href={course.file_path}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-700 text-xs transition-colors flex items-center gap-1"
                        >
                          <FiDownload size={12} />
                          تنزيل
                        </a>
                      </div>
                    )}

                    {/* المنهج الدراسي */}
                    {course.curriculum && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <span className="font-medium">المنهج:</span>
                        <span className="bg-gray-100 px-2 py-1 rounded text-xs">
                          {course.curriculum.name}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <div className="flex items-center gap-1">
                      <FiUsers />
                      <span>{course.subscribers_count} مشترك</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FiEye />
                      <span>{course.views_count} مشاهدة</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                    <img 
                      src={course.teacher.image} 
                      alt={course.teacher.name} 
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <span className="text-sm font-medium text-gray-700">{course.teacher.name}</span>
                  </div>

                  <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                    <button 
                      onClick={() => {
                        setEditingCourse(course)
                        setIsModalOpen(true)
                      }}
                      className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white p-2 rounded-xl transition-colors flex items-center justify-center gap-1"
                    >
                      <FiEdit size={16} />
                      <span className="text-sm">تعديل</span>
                    </button>
                    <button 
                      onClick={() => handleDeleteCourse(course.id)}
                      className="flex-1 bg-red-500 hover:bg-red-600 text-white p-2 rounded-xl transition-colors flex items-center justify-center gap-1"
                    >
                      <FiTrash2 size={16} />
                      <span className="text-sm">حذف</span>
                    </button>
                    <Link href={`/teacher/courses/${course.id}`} className="flex-1">
                      <button className="w-full bg-green-500 hover:bg-green-600 text-white p-2 rounded-xl transition-colors flex items-center justify-center gap-1">
                        <FiEye size={16} />
                        <span className="text-sm">عرض</span>
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="p-4 text-right text-sm font-semibold text-gray-700">الكورس</th>
                    <th className="p-4 text-right text-sm font-semibold text-gray-700">المعلم</th>
                    <th className="p-4 text-right text-sm font-semibold text-gray-700">المرحلة</th>
                    <th className="p-4 text-right text-sm font-semibold text-gray-700">المادة</th>
                    <th className="p-4 text-right text-sm font-semibold text-gray-700">المنهج</th>
                    <th className="p-4 text-right text-sm font-semibold text-gray-700">الملف</th>
                    <th className="p-4 text-right text-sm font-semibold text-gray-700">السعر</th>
                    <th className="p-4 text-right text-sm font-semibold text-gray-700">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredCourses.map((course) => (
                    <tr key={course.id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img 
                            src={course.image} 
                            alt={course.title}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                          <div>
                            <p className="font-medium text-gray-800 text-sm">{course.title}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                course.type === 'online' 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-blue-100 text-blue-800'
                              }`}>
                                {course.type === 'online' ? 'اونلاين' : 'مسجل'}
                              </span>
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                course.semester === 'one' 
                                  ? 'bg-purple-100 text-purple-800' 
                                  : 'bg-pink-100 text-pink-800'
                              }`}>
                                {course.semester === 'one' ? 'الفصل الأول' : 'الفصل الثاني'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2 justify-end">
                          <span className="text-gray-700 text-sm">{course.teacher.name}</span>
                          <img 
                            src={course.teacher.image} 
                            alt={course.teacher.name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="text-gray-700 text-sm">{course.stage?.name}</span>
                      </td>
                      <td className="p-4">
                        <span className="text-gray-700 text-sm">{course.subject?.name}</span>
                      </td>
                      <td className="p-4">
                        {course.curriculum ? (
                          <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
                            {course.curriculum.name}
                          </span>
                        ) : (
                          <span className="text-gray-400 text-xs">-</span>
                        )}
                      </td>
                      <td className="p-4">
                        {course.file_path ? (
                          <div className="flex items-center gap-2 justify-end">
                            <a
                              href={course.file_path}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-700 transition-colors flex items-center gap-1"
                              title="تنزيل ملف الكورس"
                            >
                              <FiDownload size={14} />
                              <span className="text-xs">تحميل</span>
                            </a>
                            {getFileIcon(course.file_path)}
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs">-</span>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col items-end">
                          <div className="flex items-center gap-1 text-yellow-600 font-semibold">
                            <span className="text-sm">{course.price}</span>
                            <FiDollarSign size={14} />
                          </div>
                          {course.discount && (
                            <div className="flex items-center gap-1 text-xs">
                              <span className="text-gray-500 line-through">{course.original_price}</span>
                              <span className="text-red-500">{course.discount}%</span>
                            </div>
                          )}
                        </div>
                      </td>
                      
                      <td className="p-4">
                        <div className="flex gap-2 justify-end">
                          <button 
                            onClick={() => {
                              setEditingCourse(course)
                              setIsModalOpen(true)
                            }}
                            className="bg-yellow-500 hover:bg-yellow-600 text-white p-2 rounded-xl transition-colors"
                            title="تعديل"
                          >
                            <FiEdit size={16} />
                          </button>
                          <button 
                            onClick={() => handleDeleteCourse(course.id)}
                            className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-xl transition-colors"
                            title="حذف"
                          >
                            <FiTrash2 size={16} />
                          </button>
                          <Link href={`/teacher/courses/${course.id}`}>
                            <button 
                              className="bg-green-500 hover:bg-green-600 text-white p-2 rounded-xl transition-colors"
                              title="عرض التفاصيل"
                            >
                              <FiEye size={16} />
                            </button>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <CourseModal
          course={editingCourse}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onUpdate={updateCourse}
          stages={stages}
          subjects={subjects}
          countries={countries}
          curriculums={curriculums}
        />
      </div>
    </Layout>
  )
}