'use client'
import React, { useState, useEffect } from 'react'
import { FiSave, FiUser, FiMail, FiPhone, FiCreditCard, FiMapPin, FiBook, FiDollarSign, FiImage, FiUpload, FiTrash2, FiX } from 'react-icons/fi'
import { ToastContainer, toast } from 'react-toastify'
import Layout from '@/components/Layoutteacher'
import Cookies from 'js-cookie'
import { useRouter } from 'next/navigation'
import 'react-toastify/dist/ReactToastify.css'

interface Teacher {
  id: number
  name: string
  email: string
  phone: string
  national_id: string
  teacher_type: string
  image: string | null
  total_income: number | null
  country: {
    id: number
    name: string
  }
  stages: Array<{
    id: number
    name: string
  }>
  subjects: Array<{
    id: number
    name: string
    stage: {
      id: number
      name: string
    }
  }>
  account_holder_name: string | null
  account_number: string | null
  iban: string | null
  swift_code: string | null
  branch_name: string | null
}

interface Country {
  id: number
  name: string
}

interface Stage {
  id: number
  name: string
}

interface Subject {
  id: number
  name: string
  stage_id: number
}

export default function TeacherProfilePage() {
  const [teacher, setTeacher] = useState<Teacher | null>(null)
  const [countries, setCountries] = useState<Country[]>([])
  const [allStages, setAllStages] = useState<Stage[]>([])
  const [allSubjects, setAllSubjects] = useState<Subject[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('personal')
  const [selectedStages, setSelectedStages] = useState<string[]>([])
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([])
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    national_id: '',
    teacher_type: '',
    country_id: '',
    password: '',
    password_confirmation: '',
    account_holder_name: '',
    account_number: '',
    iban: '',
    swift_code: '',
    branch_name: ''
  })
  
  const [files, setFiles] = useState({
    image: null as File | null
  })
  
  const [filePreviews, setFilePreviews] = useState({
    image: ''
  })

  const API_URL = '/api'
  const router = useRouter()

  useEffect(() => {
    fetchTeacherData()
    fetchCountries()
    fetchAllStages()
    fetchAllSubjects()
  }, [])

  useEffect(() => {
    if (teacher) {
      // تحديث الـ form data
      setFormData({
        name: teacher.name || '',
        email: teacher.email || '',
        phone: teacher.phone || '',
        national_id: teacher.national_id || '',
        teacher_type: teacher.teacher_type || '',
        country_id: teacher.country?.id?.toString() || '',
        password: '',
        password_confirmation: '',
        account_holder_name: teacher.account_holder_name || '',
        account_number: teacher.account_number || '',
        iban: teacher.iban || '',
        swift_code: teacher.swift_code || '',
        branch_name: teacher.branch_name || ''
      })

      // تحديث المراحل المختارة
      const stageIds = teacher.stages?.map(stage => stage.id.toString()) || []
      setSelectedStages(stageIds)

      // تحديث المواد المختارة
      const subjectIds = teacher.subjects?.map(subject => subject.id.toString()) || []
      setSelectedSubjects(subjectIds)
    }
  }, [teacher])

  const fetchTeacherData = async () => {
    try {
      const token = Cookies.get('teacher_token')
      if (!token) {
        toast.error('يجب تسجيل الدخول أولاً')
        router.push('/teacher/login')
        return
      }

      const res = await fetch(`${API_URL}/teachers/check-auth`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      const data = await res.json()
      
      if (data.status === 200 && data.message.teacher) {
        setTeacher(data.message.teacher)
        setFilePreviews({
          image: data.message.teacher.image || ''
        })
      } else {
        toast.error('فشل في تحميل البيانات')
      }
    } catch (err) {
      toast.error('حدث خطأ في تحميل البيانات')
    } finally {
      setLoading(false)
    }
  }

  const fetchCountries = async () => {
    try {
      const res = await fetch(`${API_URL}/country/index`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filters: {},
          orderBy: "name",
          orderByDirection: "asc",
          perPage: 100,
          paginate: true,
          delete: false
        })
      })
      const data = await res.json()
      if (data.status === 200) {
        setCountries(data.data || [])
      }
    } catch (err) {
      console.error('Error fetching countries:', err)
    }
  }

  const fetchAllStages = async () => {
    try {
      const res = await fetch(`${API_URL}/stage/index`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filters: {},
          orderBy: "name",
          orderByDirection: "asc",
          perPage: 100,
          paginate: true,
          delete: false
        })
      })
      const data = await res.json()
      if (data.status === 200) {
        setAllStages(data.data || [])
      }
    } catch (err) {
      console.error('Error fetching stages:', err)
    }
  }

  const fetchAllSubjects = async () => {
    try {
      const res = await fetch(`${API_URL}/subject/index`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filters: {},
          orderBy: "name",
          orderByDirection: "asc",
          perPage: 100,
          paginate: true,
          delete: false
        })
      })
      const data = await res.json()
      if (data.status === 200) {
        setAllSubjects(data.data || [])
      }
    } catch (err) {
      console.error('Error fetching subjects:', err)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setFiles(prev => ({ ...prev, [field]: file }))
      
      const reader = new FileReader()
      reader.onload = (e) => {
        setFilePreviews(prev => ({ ...prev, [field]: e.target?.result as string }))
      }
      reader.readAsDataURL(file)
    }
  }

  const removeFile = (field: string) => {
    setFiles(prev => ({ ...prev, [field]: null }))
    setFilePreviews(prev => ({ ...prev, [field]: '' }))
  }

  const handleStageToggle = (stageId: string) => {
    setSelectedStages(prev => {
      if (prev.includes(stageId)) {
        return prev.filter(id => id !== stageId)
      } else {
        return [...prev, stageId]
      }
    })
  }

  const handleSubjectToggle = (subjectId: string) => {
    setSelectedSubjects(prev => {
      if (prev.includes(subjectId)) {
        return prev.filter(id => id !== subjectId)
      } else {
        return [...prev, subjectId]
      }
    })
  }

  const removeStage = (stageId: string) => {
    setSelectedStages(prev => prev.filter(id => id !== stageId))
  }

  const removeSubject = (subjectId: string) => {
    setSelectedSubjects(prev => prev.filter(id => id !== subjectId))
  }

  const getStageName = (stageId: string) => {
    const stage = allStages.find(s => s.id.toString() === stageId)
    return stage?.name || `المرحلة ${stageId}`
  }

  const getSubjectName = (subjectId: string) => {
    const subject = allSubjects.find(s => s.id.toString() === subjectId)
    return subject?.name || `المادة ${subjectId}`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const token = Cookies.get('teacher_token')
      if (!token) {
        toast.error('يجب تسجيل الدخول أولاً')
        return
      }

      const payload = new FormData()

      // 1. إضافة البيانات الأساسية
      Object.entries(formData).forEach(([key, value]) => {
        if (key !== 'password' && key !== 'password_confirmation') {
          if (value !== undefined && value !== null && value !== '') {
            payload.append(key, value.toString())
          }
        }
      })

      // 2. إضافة كلمة المرور فقط إذا تم إدخالها
      if (formData.password && formData.password.trim() !== '') {
        payload.append('password', formData.password)
        payload.append('password_confirmation', formData.password_confirmation)
      }

      // 3. إضافة المراحل - بالطريقة الصحيحة
      console.log('Selected Stages:', selectedStages)
      console.log('Selected Subjects:', selectedSubjects)

      // **الطريقة الصحيحة**: إضافة كل مرحلة كمفتاح منفصل
      selectedStages.forEach((stageId, index) => {
        payload.append(`stages[${index}]`, stageId)
      })

      // **الطريقة الصحيحة**: إضافة كل مادة كمفتاح منفصل
      selectedSubjects.forEach((subjectId, index) => {
        payload.append(`subjects[${index}]`, subjectId)
      })

      // 4. إضافة الملفات
      if (files.image) {
        payload.append('image', files.image)
      }

      // لوج البيانات اللي بتبعت للـ API
      console.log('=== Sending to API ===')
      for (const [key, value] of payload.entries()) {
        console.log(`${key}:`, value)
      }

      const res = await fetch(`${API_URL}/teachers/update-profile`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: payload
      })

      const data = await res.json()
      console.log('API Response:', data)

      if (data.status === 200 || data.message?.includes('success') || data.message?.includes('تم')) {
        toast.success('تم تحديث البيانات بنجاح')
        // إعادة تحميل البيانات من السيرفر
        fetchTeacherData()
        setFiles({ image: null })
        
        // إعادة تعيين كلمة المرور
        setFormData(prev => ({
          ...prev,
          password: '',
          password_confirmation: ''
        }))
      } else {
        if (data.errors) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          Object.values(data.errors).forEach((error: any) => {
            if (Array.isArray(error)) {
              error.forEach(err => toast.error(err))
            } else {
              toast.error(error)
            }
          })
        } else {
          toast.error(data.message || 'فشل في تحديث البيانات')
        }
      }
    } catch (err) {
      console.error('Update error:', err)
      toast.error('حدث خطأ أثناء التحديث')
    } finally {
      setSaving(false)
    }
  }

  const tabs = [
    { id: 'personal', name: 'البيانات الشخصية', icon: FiUser },
    { id: 'academic', name: 'البيانات الأكاديمية', icon: FiBook },
    { id: 'financial', name: 'البيانات المالية', icon: FiDollarSign },
    { id: 'documents', name: 'المستندات', icon: FiImage }
  ]

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">جاري تحميل البيانات...</p>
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
        />

        {/* Header Section */}
        <div className="bg-white rounded-3xl p-8 mb-6 shadow-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="relative">
                <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg overflow-hidden ring-2 ring-white">
                  {filePreviews.image ? (
                    <img 
                      src={filePreviews.image} 
                      alt={teacher?.name}
                      className="w-full h-full rounded-2xl object-cover"
                    />
                  ) : (
                    <FiUser className="text-white text-3xl" />
                  )}
                </div>
              </div>
              
              <div className='mr-5'>
                <h1 className="text-3xl font-bold text-gray-800">{teacher?.name}</h1>
                <p className="text-gray-600 mt-1">{teacher?.email}</p>
                <div className="flex items-center gap-4 mt-2">
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                    {teacher?.teacher_type}
                  </span>
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                    {teacher?.country?.name}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-2xl font-bold text-green-600">{teacher?.total_income || 0} ر.س</div>
              <div className="text-gray-600">إجمالي الدخل</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-lg border border-gray-200 overflow-hidden">
          {/* Tabs Navigation */}
          <div className="border-b border-gray-200">
            <div className="flex overflow-x-auto">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center px-6 py-4 border-b-2 transition-all duration-300 whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600 bg-blue-50'
                        : 'border-transparent text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="mr-2" />
                    {tab.name}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8">
            {/* Personal Information Tab */}
            {activeTab === 'personal' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">البيانات الشخصية</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
                      <FiUser className="mr-2 text-blue-500" />
                      الاسم الكامل
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full bg-gray-50 border-2 border-gray-300 rounded-2xl p-4 text-gray-800 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-300"
                      required
                    />
                  </div>

                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
                      <FiMail className="mr-2 text-green-500" />
                      البريد الإلكتروني
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full bg-gray-50 border-2 border-gray-300 rounded-2xl p-4 text-gray-800 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-300"
                      disabled
                    />
                  </div>

                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
                      <FiPhone className="mr-2 text-red-500" />
                      رقم الهاتف
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full bg-gray-50 border-2 border-gray-300 rounded-2xl p-4 text-gray-800 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-300"
                      required
                    />
                  </div>

              

                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
                      <FiMapPin className="mr-2 text-teal-500" />
                      الدولة
                    </label>
                    <select
                      name="country_id"
                      value={formData.country_id}
                      onChange={handleInputChange}
                      className="w-full bg-gray-50 border-2 border-gray-300 rounded-2xl p-4 text-gray-800 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-300"
                      required
                    >
                      <option value="">اختر الدولة</option>
                      {countries.map(country => (
                        <option key={country.id} value={country.id}>
                          {country.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Password Section */}
                <div className="border-t border-gray-200 pt-6 mt-6">
                  <h3 className="text-xl font-semibold text-gray-800 mb-4">تغيير كلمة المرور</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="group">
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        كلمة المرور الجديدة
                      </label>
                      <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        className="w-full bg-gray-50 border-2 border-gray-300 rounded-2xl p-4 text-gray-800 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-300"
                        placeholder="اتركه فارغاً للحفاظ على كلمة المرور الحالية"
                      />
                    </div>

                    <div className="group">
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        تأكيد كلمة المرور
                      </label>
                      <input
                        type="password"
                        name="password_confirmation"
                        value={formData.password_confirmation}
                        onChange={handleInputChange}
                        className="w-full bg-gray-50 border-2 border-gray-300 rounded-2xl p-4 text-gray-800 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-300"
                        placeholder="اتركه فارغاً للحفاظ على كلمة المرور الحالية"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Academic Information Tab */}
            {activeTab === 'academic' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">البيانات الأكاديمية</h2>
                
                <div className="grid grid-cols-1 gap-6">
                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
                      <FiBook className="mr-2 text-blue-500" />
                      التخصص / نوع المعلم
                    </label>
                    <input
                      type="text"
                      name="teacher_type"
                      value={formData.teacher_type}
                      onChange={handleInputChange}
                      className="w-full bg-gray-50 border-2 border-gray-300 rounded-2xl p-4 text-gray-800 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-300"
                      placeholder="مثال: مدرس لغة عربية، مدرس رياضيات، إلخ..."
                    />
                  </div>

                  {/* Stages Multi-Select */}
                  <div className="group">
                    <div className="flex justify-between items-center mb-3">
                      <label className="block text-sm font-semibold text-gray-700">
                        المراحل الدراسية
                      </label>
                      <span className="text-sm text-gray-500">
                        {selectedStages.length} مختارة
                      </span>
                    </div>
                    
                    <div className="space-y-3">
                      {/* Selected Stages */}
                      {selectedStages.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4 p-3 bg-blue-50 rounded-xl border border-blue-200">
                          {selectedStages.map(stageId => (
                            <div 
                              key={stageId} 
                              className="bg-blue-100 text-blue-800 px-3 py-2 rounded-lg border border-blue-300 text-sm font-medium flex items-center gap-2"
                            >
                              {getStageName(stageId)}
                              <button
                                type="button"
                                onClick={() => removeStage(stageId)}
                                className="text-blue-600 hover:text-blue-800 transition-colors"
                              >
                                <FiX className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Stages Selection */}
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {allStages.map(stage => (
                          <button
                            type="button"
                            key={stage.id}
                            className={`border-2 rounded-xl p-4 text-right transition-all duration-200 ${
                              selectedStages.includes(stage.id.toString())
                                ? 'border-blue-500 bg-blue-50 text-blue-800'
                                : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50 text-gray-800'
                            }`}
                            onClick={() => handleStageToggle(stage.id.toString())}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-medium">{stage.name}</span>
                              <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                                selectedStages.includes(stage.id.toString())
                                  ? 'bg-blue-500 border-blue-500'
                                  : 'bg-white border-gray-400'
                              }`}>
                                {selectedStages.includes(stage.id.toString()) && (
                                  <div className="w-2 h-2 bg-white rounded-sm"></div>
                                )}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Subjects Multi-Select */}
                  <div className="group">
                    <div className="flex justify-between items-center mb-3">
                      <label className="block text-sm font-semibold text-gray-700">
                        المواد الدراسية
                      </label>
                      <span className="text-sm text-gray-500">
                        {selectedSubjects.length} مختارة
                      </span>
                    </div>
                    
                    <div className="space-y-3">
                      {/* Selected Subjects */}
                      {selectedSubjects.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4 p-3 bg-green-50 rounded-xl border border-green-200">
                          {selectedSubjects.map(subjectId => (
                            <div 
                              key={subjectId} 
                              className="bg-green-100 text-green-800 px-3 py-2 rounded-lg border border-green-300 text-sm font-medium flex items-center gap-2"
                            >
                              {getSubjectName(subjectId)}
                              <button
                                type="button"
                                onClick={() => removeSubject(subjectId)}
                                className="text-green-600 hover:text-green-800 transition-colors"
                              >
                                <FiX className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Subjects Selection */}
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {allSubjects.map(subject => (
                          <button
                            type="button"
                            key={subject.id}
                            className={`border-2 rounded-xl p-4 text-right transition-all duration-200 ${
                              selectedSubjects.includes(subject.id.toString())
                                ? 'border-green-500 bg-green-50 text-green-800'
                                : 'border-gray-300 hover:border-green-400 hover:bg-green-50 text-gray-800'
                            }`}
                            onClick={() => handleSubjectToggle(subject.id.toString())}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-medium">{subject.name}</span>
                              <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                                selectedSubjects.includes(subject.id.toString())
                                  ? 'bg-green-500 border-green-500'
                                  : 'bg-white border-gray-400'
                              }`}>
                                {selectedSubjects.includes(subject.id.toString()) && (
                                  <div className="w-2 h-2 bg-white rounded-sm"></div>
                                )}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Current Data Display */}
                  {teacher && (teacher.stages?.length > 0 || teacher.subjects?.length > 0) && (
                    <div className="border-t border-gray-200 pt-6 mt-6">
                      <h3 className="text-xl font-semibold text-gray-800 mb-4">البيانات الحالية في النظام</h3>
                      
                      {teacher.stages?.length > 0 && (
                        <div className="mb-4">
                          <label className="block text-sm font-semibold text-gray-700 mb-3">
                            المراحل المسجلة:
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {teacher.stages.map(stage => (
                              <span
                                key={stage.id}
                                className="bg-gray-100 text-gray-800 px-3 py-2 rounded-xl border border-gray-300 text-sm font-medium"
                              >
                                {stage.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {teacher.subjects?.length > 0 && (
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-3">
                            المواد المسجلة:
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {teacher.subjects.map(subject => (
                              <span
                                key={subject.id}
                                className="bg-gray-100 text-gray-800 px-3 py-2 rounded-xl border border-gray-300 text-sm font-medium"
                              >
                                {subject.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Financial Information Tab */}
            {activeTab === 'financial' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">البيانات المالية</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      اسم صاحب الحساب
                    </label>
                    <input
                      type="text"
                      name="account_holder_name"
                      value={formData.account_holder_name}
                      onChange={handleInputChange}
                      className="w-full bg-gray-50 border-2 border-gray-300 rounded-2xl p-4 text-gray-800 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-300"
                    />
                  </div>

                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      رقم الحساب
                    </label>
                    <input
                      type="text"
                      name="account_number"
                      value={formData.account_number}
                      onChange={handleInputChange}
                      className="w-full bg-gray-50 border-2 border-gray-300 rounded-2xl p-4 text-gray-800 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-300"
                    />
                  </div>

                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      رقم IBAN
                    </label>
                    <input
                      type="text"
                      name="iban"
                      value={formData.iban}
                      onChange={handleInputChange}
                      className="w-full bg-gray-50 border-2 border-gray-300 rounded-2xl p-4 text-gray-800 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-300"
                    />
                  </div>

                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      رمز SWIFT
                    </label>
                    <input
                      type="text"
                      name="swift_code"
                      value={formData.swift_code}
                      onChange={handleInputChange}
                      className="w-full bg-gray-50 border-2 border-gray-300 rounded-2xl p-4 text-gray-800 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-300"
                    />
                  </div>

                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      اسم الفرع
                    </label>
                    <input
                      type="text"
                      name="branch_name"
                      value={formData.branch_name}
                      onChange={handleInputChange}
                      className="w-full bg-gray-50 border-2 border-gray-300 rounded-2xl p-4 text-gray-800 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-300"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Documents Tab */}
            {activeTab === 'documents' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">الصورة الشخصية</h2>
                
                <div className="max-w-md mx-auto">
                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      الصورة الشخصية
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-2xl p-6 text-center transition-all duration-300 hover:border-blue-400 bg-gray-50">
                      {filePreviews.image ? (
                        <div className="mb-4">
                          <img 
                            src={filePreviews.image} 
                            alt="معاينة الصورة الشخصية"
                            className="w-32 h-32 rounded-xl object-cover mx-auto border-2 border-blue-200"
                          />
                          <button
                            type="button"
                            onClick={() => removeFile('image')}
                            className="mt-2 bg-red-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-700 transition-colors flex items-center gap-1 mx-auto"
                          >
                            <FiTrash2 className="w-4 h-4" />
                            حذف الصورة
                          </button>
                        </div>
                      ) : (
                        <>
                          <FiUpload className="text-gray-400 text-2xl mx-auto mb-3" />
                          <p className="text-gray-600 mb-2">اسحب وأفلت الصورة هنا أو انقر للاختيار</p>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, 'image')}
                        className="hidden"
                        id="image"
                      />
                      <label
                        htmlFor="image"
                        className="bg-blue-600 text-white px-4 py-2 rounded-xl cursor-pointer transition-all duration-300 hover:bg-blue-700 inline-block"
                      >
                        {filePreviews.image ? 'تغيير الصورة' : 'اختيار صورة'}
                      </label>
                      {files.image && !filePreviews.image && (
                        <p className="text-green-600 mt-2">تم اختيار: {files.image.name}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Save Button */}
            <div className="flex gap-4 pt-8 border-t border-gray-200 mt-8">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-4 rounded-2xl flex items-center justify-center transition-all duration-300 transform hover:-translate-y-1 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:transform-none disabled:hover:shadow-lg border border-blue-500 font-semibold"
              >
                {saving ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    جاري الحفظ...
                  </div>
                ) : (
                  <>
                    <FiSave className="mr-2" />
                    حفظ التغييرات
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  )
}