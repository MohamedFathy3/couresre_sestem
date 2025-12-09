'use client'
import React, { useState, useEffect } from 'react'
import { Switch } from '@headlessui/react'
import { ToastContainer, toast } from 'react-toastify'
import { FiPlus, FiEdit, FiTrash2, FiX, FiChevronUp, FiChevronDown, FiSearch, FiImage, FiFilter, FiRefreshCw, FiEye } from 'react-icons/fi'
import Layout from '@/components/Layout'

type Curriculum = {
  id: number
  name: string
  active: boolean
  image?: string
  created_at: string
  updated_at: string
}

const Modal = ({ isOpen, onClose, children, title }: { isOpen: boolean, onClose: () => void, children: React.ReactNode, title: string }) => {
  if (!isOpen) return null
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="relative bg-white border border-gray-200 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-scaleIn">
        <div className="sticky top-0 bg-white z-10 p-6 border-b border-gray-200 flex justify-between items-center rounded-t-2xl">
          <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-red-500 transition-all duration-300 transform hover:scale-110"
          >
            <FiX size={28} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

// Toggle Switch Component
const ToggleSwitch = ({ 
  active, 
  onToggle, 
  curriculumId 
}: { 
  active: boolean
  onToggle: (curriculumId: number, newStatus: boolean) => Promise<void>
  curriculumId: number
}) => {
  const [isLoading, setIsLoading] = useState(false)

  const handleToggle = async () => {
    setIsLoading(true)
    try {
      await onToggle(curriculumId, !active)
    } catch (error) {
      // Error is handled in the parent function
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <button
      onClick={handleToggle}
      disabled={isLoading}
      className={`relative inline-flex items-center h-6 rounded-full w-12 transition-all duration-300 ${
        active 
          ? 'bg-blue-600 shadow-lg shadow-blue-500/30' 
          : 'bg-gray-300 shadow-inner'
      } transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      <span
        className={`inline-block w-5 h-5 transform bg-white rounded-full shadow-lg transition-all duration-300 ${
          active ? 'translate-x-6' : 'translate-x-1'
        } ${isLoading ? 'animate-pulse' : ''}`}
      />
    </button>
  )
}

export default function CurriculumPage() {
  const [curriculums, setCurriculums] = useState<Curriculum[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [sortField, setSortField] = useState<keyof Curriculum>('name')
  const [sortDirection, setSortDirection] = useState<'asc'|'desc'>('asc')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCurriculum, setEditingCurriculum] = useState<Curriculum|null>(null)
  const [formData, setFormData] = useState({
    name: '',
    active: '1',
    image: null as File|null
  })
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [nameFilter, setNameFilter] = useState('')

  const API_URL = '/api'

  const fetchCurriculums = async () => {
    console.log('📡 [fetchCurriculums] Fetching curriculums...')
    try {
      const res = await fetch(`${API_URL}/curriculum/index`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filters: {},
          orderBy: "id",
          orderByDirection: "asc",
          perPage: 300,
          paginate: true,
          delete: false
        })
      })
      const data = await res.json()
      console.log('📡 [fetchCurriculums] Response:', data)
      
      if (data.status === 200) {
        console.log(`✅ [fetchCurriculums] Success! Found ${data.data?.length || 0} curriculums`)
        setCurriculums(data.data || [])
      } else {
        console.error(`❌ [fetchCurriculums] Failed with status: ${data.status}`)
        toast.error('Failed to load curriculum')
      }
    } catch (err) {
      console.error('🔥 [fetchCurriculums] Error:', err)
      toast.error('Error loading curriculum')
    }
  }

  useEffect(() => {
    console.log('🚀 [CurriculumPage] Component mounted')
    fetchCurriculums()
  }, [])

  // CRUD Operations
  const createCurriculum = async (payload: FormData): Promise<boolean> => {
    console.log('➕ [createCurriculum] Creating new curriculum')
    console.log('➕ [createCurriculum] Payload entries:', Array.from(payload.entries()))
    
    try {
      const res = await fetch(`${API_URL}/curriculum`, { 
        method: 'POST', 
        body: payload 
      })
      const data = await res.json()
      console.log('➕ [createCurriculum] Response:', data)
      
      if (data.status === 200 || data.success) {
        console.log('✅ [createCurriculum] Curriculum created successfully')
        return true
      } else {
        console.error('❌ [createCurriculum] Failed to add curriculum:', data.message)
        if (data.errors) {
          console.error('❌ [createCurriculum] Validation errors:', data.errors)
        }
        toast.error(data.message || 'Failed to add curriculum')
        return false
      }
    } catch (err) {
      console.error('🔥 [createCurriculum] Error:', err)
      toast.error('Error adding curriculum')
      return false
    }
  }

  const updateCurriculum = async (id: number, payload: FormData): Promise<boolean> => {
    console.log(`✏️ [updateCurriculum] Updating curriculum ${id}`)
    console.log('✏️ [updateCurriculum] Payload entries:', Array.from(payload.entries()))
    
    try {
      const res = await fetch(`${API_URL}/curriculum/update/${id}`, { 
        method: 'POST', 
        body: payload 
      })
      const data = await res.json()
      console.log('✏️ [updateCurriculum] Response:', data)
      
      if (data.status === 200 || data.success) {
        console.log(`✅ [updateCurriculum] Curriculum ${id} updated successfully`)
        return true
      } else {
        console.error(`❌ [updateCurriculum] Failed to update curriculum ${id}:`, data.message)
        if (data.errors) {
          console.error('❌ [updateCurriculum] Validation errors:', data.errors)
          Object.values(data.errors).forEach((arr: unknown) => {
            if (Array.isArray(arr)) {
              arr.forEach((e: unknown) => {
                if (typeof e === 'string') {
                  toast.error(e)
                }
              })
            }
          })
        } else {
          toast.error(data.message || 'Failed to update curriculum')
        }
        return false
      }
    } catch (err) {
      console.error(`🔥 [updateCurriculum] Error for curriculum ${id}:`, err)
      toast.error('Error updating curriculum')
      return false
    }
  }

  const toggleCurriculumActive = async (id: number, newStatus: boolean): Promise<void> => {
    console.log(`🔘 [toggleCurriculumActive] Toggling curriculum ${id} to ${newStatus ? 'active' : 'inactive'}`)
    const originalCurriculums = [...curriculums]
    
    // Immediate UI update
    setCurriculums(prevCurriculums =>
      prevCurriculums.map(curriculum =>
        curriculum.id === id ? { ...curriculum, active: newStatus } : curriculum
      )
    )
    
    try {
      const payloads = [
        { active: newStatus ? 1 : 0 },
        { active: newStatus },
        { status: newStatus ? 1 : 0 },
        { status: newStatus },
        { is_active: newStatus ? 1 : 0 },
        { is_active: newStatus }
      ]

      let success = false
      let lastError = ''

      for (const payload of payloads) {
        try {
          console.log(`🔘 [toggleCurriculumActive] Trying payload:`, payload)
          const res = await fetch(`${API_URL}/curriculum/${id}/active`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          })
          
          const data = await res.json()
          console.log(`🔘 [toggleCurriculumActive] Response:`, data)

          if (data.status === 200 || data.success || data.message?.includes('success')) {
            console.log(`✅ [toggleCurriculumActive] Success with payload:`, payload)
            success = true
            toast.success(`Curriculum ${newStatus ? 'activated' : 'deactivated'} successfully! 🎉`)
            await fetchCurriculums()
            break
          } else {
            lastError = data.message || 'Unknown error'
            console.error(`❌ [toggleCurriculumActive] Failed with message:`, lastError)
          }
        } catch (err) {
          console.error(`❌ [toggleCurriculumActive] Attempt failed:`, err)
          lastError = 'Request failed'
        }
      }

      if (!success) {
        console.error(`❌ [toggleCurriculumActive] All attempts failed for curriculum ${id}`)
        throw new Error(lastError || 'All attempts failed')
      }

    } catch (err) {
      // Revert to original state if request fails
      console.error(`🔥 [toggleCurriculumActive] Error for curriculum ${id}:`, err)
      setCurriculums(originalCurriculums)
      toast.error('Failed to update curriculum status')
    }
  }

  const deleteCurriculum = async (id: number): Promise<boolean> => {
    console.log(`🗑️ [deleteCurriculum] Attempting to delete curriculum ${id}`)
    if (!confirm('Are you sure you want to delete this curriculum?')) return false
    
    try {
      const res = await fetch(`${API_URL}/curriculum/delete`, { 
        method:'DELETE', 
        headers:{'Content-Type':'application/json'}, 
        body: JSON.stringify({ items:[id] }) 
      })
      const data = await res.json()
      console.log('🗑️ [deleteCurriculum] Response:', data)
      
      if (data.status === 200 || data.success) {
        console.log(`✅ [deleteCurriculum] Curriculum ${id} deleted successfully`)
        toast.success('Curriculum deleted successfully! 🗑️')
        await fetchCurriculums()
        return true
      } else {
        console.error(`❌ [deleteCurriculum] Failed to delete curriculum ${id}:`, data.message)
        toast.error(data.message || 'Failed to delete curriculum')
        return false
      }
    } catch (err) {
      console.error(`🔥 [deleteCurriculum] Error for curriculum ${id}:`, err)
      toast.error('Error deleting curriculum')
      return false
    }
  }

  // Modal Handlers
  const openAddModal = () => {
    console.log('➕ [openAddModal] Opening add modal')
    setEditingCurriculum(null)
    setFormData({ 
      name: '', 
      active: '1', 
      image: null 
    })
    setImagePreview(null)
    setIsModalOpen(true)
  }

  const openEditModal = (curriculum: Curriculum) => {
    console.log(`✏️ [openEditModal] Opening edit modal for curriculum ${curriculum.id}: ${curriculum.name}`)
    console.log(`✏️ [openEditModal] Curriculum data:`, curriculum)
    
    setEditingCurriculum(curriculum)
    setFormData({
      name: curriculum.name || '',
      active: curriculum.active ? '1' : '0',
      image: null
    })
    
    if (curriculum.image) {
      const imageUrl = curriculum.image.startsWith('http') 
        ? curriculum.image 
        : `${API_URL}/${curriculum.image}`
      console.log(`🖼️ [openEditModal] Setting image preview: ${imageUrl}`)
      setImagePreview(imageUrl)
    } else {
      setImagePreview(null)
    }
    
    setIsModalOpen(true)
  }

  const closeModal = () => { 
    console.log('❌ [closeModal] Closing modal')
    setIsModalOpen(false)
    setImagePreview(null)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    console.log(`📝 [handleInputChange] Field ${name} changed to: ${value}`)
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) {
      console.log('🖼️ [handleFileChange] No file selected')
      return
    }
    
    const file = e.target.files[0]
    console.log(`🖼️ [handleFileChange] File selected: ${file.name}, size: ${file.size} bytes`)
    setFormData(prev => ({ ...prev, image: file }))
    
    const reader = new FileReader()
    reader.onloadend = () => {
      console.log(`🖼️ [handleFileChange] File preview loaded`)
      setImagePreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log('📤 [handleSubmit] Form submission started')
    setIsSubmitting(true)
    
    // Validation
    if (!formData.name.trim()) { 
      console.error('❌ [handleSubmit] Name is required')
      toast.error('Name is required')
      setIsSubmitting(false)
      return 
    }

    console.log('📦 [handleSubmit] Building FormData...')
    const payload = new FormData()
    payload.append('name', formData.name)
    payload.append('active', formData.active)
    
    if (formData.image) {
      console.log(`📦 [handleSubmit] Adding image: ${formData.image.name}`)
      payload.append('image', formData.image)
    }

    let success = false
    
    if (editingCurriculum) {
      console.log(`✏️ [handleSubmit] Updating curriculum ${editingCurriculum.id}`)
      success = await updateCurriculum(editingCurriculum.id, payload)
    } else {
      console.log(`➕ [handleSubmit] Creating new curriculum`)
      success = await createCurriculum(payload)
    }

    setIsSubmitting(false)
    
    if (success) {
      console.log('✅ [handleSubmit] Operation successful, refreshing curriculums')
      toast.success(
        editingCurriculum ? 'Curriculum updated successfully! ✨' : 'Curriculum added successfully! 🎉'
      )
      await fetchCurriculums()
      closeModal()
    } else {
      console.error('❌ [handleSubmit] Operation failed')
    }
  }

  // Filtering and Sorting
  const filteredCurriculums = curriculums.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  )
  
  const nameFilteredCurriculums = nameFilter 
    ? filteredCurriculums.filter(c => {
        if (nameFilter === 'A-Z') {
          // Check for Arabic characters
          return /^[\u0600-\u06FF]/.test(c.name)
        } else {
          // Check for English characters
          return /^[a-zA-Z]/.test(c.name)
        }
      })
    : filteredCurriculums
  
  const sortedCurriculums = [...nameFilteredCurriculums].sort((a,b) => {
    const aVal = a[sortField] ?? ''
    const bVal = b[sortField] ?? ''
    const aStr = typeof aVal === 'string' ? aVal.toLowerCase() : String(aVal)
    const bStr = typeof bVal === 'string' ? bVal.toLowerCase() : String(bVal)
    if (aStr < bStr) return sortDirection === 'asc' ? -1 : 1
    if (aStr > bStr) return sortDirection === 'asc' ? 1 : -1
    return 0
  })
  
  console.log(`📊 [CurriculumPage] Total curriculums: ${sortedCurriculums.length}`)
  
  const handleSort = (field: keyof Curriculum) => {
    console.log(`⬆️ [handleSort] Sorting by ${field}, current: ${sortField}, direction: ${sortDirection}`)
    if (sortField === field) {
      const newDirection = sortDirection === 'asc' ? 'desc' : 'asc'
      console.log(`⬆️ [handleSort] Changing direction to ${newDirection}`)
      setSortDirection(newDirection)
    }
    else { 
      console.log(`⬆️ [handleSort] Setting new sort field: ${field}`)
      setSortField(field)
      setSortDirection('asc') 
    }
  }
  
  const renderSortIcon = (field: keyof Curriculum) => {
    if (sortField !== field) return null
    return sortDirection === 'asc' 
      ? <FiChevronUp size={16} className="text-blue-600"/> 
      : <FiChevronDown size={16} className="text-blue-600"/>
  }

  const applyNameFilter = (filterType: string) => {
    console.log(`🔍 [applyNameFilter] Applying name filter: ${filterType}`)
    setNameFilter(filterType)
    setIsFilterOpen(false)
  }

  const resetFilter = () => {
    console.log('🔄 [resetFilter] Resetting all filters')
    setNameFilter('')
    setSearchTerm('')
    setSortField('name')
    setSortDirection('asc')
  }

  const hasActiveFilters = nameFilter !== '' || searchTerm !== ''
  console.log(`🔍 [CurriculumPage] Has active filters: ${hasActiveFilters}`)

  // Helper function to safely handle image URLs
  const getImageUrl = (image?: string): string => {
    if (!image) return ''
    return image.startsWith('http') ? image : `${API_URL}/${image}`
  }

  // Helper function to handle image click
  const handleImageClick = (image?: string) => {
    if (!image) return
    const imageUrl = getImageUrl(image)
    window.open(imageUrl, '_blank')
  }

  return (
    <Layout>
      <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen">
        <ToastContainer 
          position="top-right" 
          autoClose={3000} 
          theme="light"
          toastClassName="!bg-white !border !border-gray-200 !text-gray-800 !rounded-xl !shadow-lg"
        />
        
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-6">
          <div className="text-center lg:text-left">
            <h1 className="text-4xl font-bold text-gray-800 mb-3 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Curriculum Management
            </h1>
            <p className="text-gray-600 text-lg">
              Total Curriculums: <span className="font-bold text-blue-600">{sortedCurriculums.length}</span>
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
            {/* Search */}
            <div className="relative w-full sm:w-80">
              <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search curriculums..." 
                value={searchTerm} 
                onChange={e=>{
                  console.log(`🔍 [Search] Value changed: "${e.target.value}"`)
                  setSearchTerm(e.target.value)
                }} 
                className="w-full bg-white border-2 border-gray-300 text-gray-800 pl-12 pr-4 py-3 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 shadow-sm hover:shadow-md"
              />
            </div>
            
            {/* Filter Button */}
            <div className="relative">
              <button 
                onClick={() => {
                  console.log(`🔍 [FilterButton] Clicked, current: ${isFilterOpen}, new: ${!isFilterOpen}`)
                  setIsFilterOpen(!isFilterOpen)
                }}
                className={`flex items-center px-6 py-3 rounded-2xl border-2 transition-all duration-300 transform hover:scale-105 ${
                  nameFilter 
                    ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/25' 
                    : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500 hover:shadow-md'
                }`}
              >
                <FiFilter className="mr-2" /> 
                Filter
                {nameFilter && (
                  <span className="ml-2 bg-white text-blue-600 text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                    {nameFilter === 'A-Z' ? 'AR' : 'EN'}
                  </span>
                )}
              </button>
              
              {isFilterOpen && (
                <div className="absolute top-full right-0 mt-3 bg-white border-2 border-gray-200 rounded-2xl shadow-2xl z-10 w-56 overflow-hidden">
                  <div className="p-3">
                    <button 
                      onClick={() => applyNameFilter('A-Z')}
                      className={`block w-full text-left px-4 py-3 rounded-xl transition-all duration-300 mb-2 ${
                        nameFilter === 'A-Z' 
                          ? 'bg-blue-600 text-white shadow-md' 
                          : 'text-gray-700 hover:bg-blue-50 hover:transform hover:scale-105'
                      }`}
                    >
                      Arabic Curriculum (A-Z)
                    </button>
                    <button 
                      onClick={() => applyNameFilter('a-z')}
                      className={`block w-full text-left px-4 py-3 rounded-xl transition-all duration-300 ${
                        nameFilter === 'a-z' 
                          ? 'bg-blue-600 text-white shadow-md' 
                          : 'text-gray-700 hover:bg-blue-50 hover:transform hover:scale-105'
                      }`}
                    >
                      English Curriculum (a-z)
                    </button>
                    <hr className="my-3 border-gray-200" />
                    <button 
                      onClick={resetFilter}
                      className="flex items-center justify-center w-full px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-all duration-300 hover:transform hover:scale-105"
                    >
                      <FiRefreshCw className="mr-2" /> Reset Filters
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            {/* Add Button */}
            <button 
              onClick={openAddModal} 
              className="flex items-center bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-3 rounded-2xl shadow-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
            >
              <FiPlus className="mr-2" /> Add New Curriculum
            </button>
          </div>
        </div>

        {/* Table Container */}
        <div className="bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden">
          {/* Table Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Curriculum List</h2>
              <div className="flex items-center gap-4 text-blue-100">
                <span className="text-sm">Sorted by: {sortField}</span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  nameFilter ? 'bg-white text-blue-600' : 'bg-blue-500 text-white'
                }`}>
                  {nameFilter || 'All Curriculums'}
                </span>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th 
                    onClick={() => handleSort('name')} 
                    className="cursor-pointer px-8 py-6 text-left font-bold text-gray-700 uppercase tracking-wider group transition-all duration-300 hover:bg-blue-50"
                  >
                    <div className="flex items-center gap-2">
                      <span>Curriculum Name</span>
                      {renderSortIcon('name')}
                    </div>
                  </th>
                  <th className="px-8 py-6 text-left font-bold text-gray-700 uppercase tracking-wider">Image</th>
                  <th className="px-8 py-6 text-left font-bold text-gray-700 uppercase tracking-wider">Status</th>
                  <th className="px-8 py-6 text-left font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {sortedCurriculums.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-8 py-16 text-center">
                      <div className="flex flex-col items-center justify-center text-gray-500">
                        <FiSearch size={64} className="mb-4 text-gray-300" />
                        <p className="text-2xl mb-2 font-light text-gray-400">No curriculums found</p>
                        <p className="text-gray-400">Try adjusting your search or filters</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  sortedCurriculums.map((curriculum, index) => {
                    const imageUrl = getImageUrl(curriculum.image)
                    
                    return (
                      <tr 
                        key={curriculum.id} 
                        className="transition-all duration-500 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 group"
                        style={{ animationDelay: `${index * 0.05}s` }}
                      >
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div>
                              <div className="font-semibold text-gray-800 text-lg group-hover:text-blue-600 transition-colors duration-300">
                                {curriculum.name}
                              </div>
                              <div className="text-sm text-gray-500 mt-1">
                                Created: {new Date(curriculum.created_at).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          {curriculum.image ? (
                            <div className="flex items-center">
                              <img 
                                src={imageUrl}
                                alt={curriculum.name}
                                className="w-16 h-16 object-cover rounded-xl border-2 border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer"
                                onClick={() => handleImageClick(curriculum.image)}
                              />
                              <FiEye 
                                className="ml-2 text-blue-500 hover:text-blue-600 cursor-pointer transition-colors duration-300"
                                onClick={() => handleImageClick(curriculum.image)}
                              />
                            </div>
                          ) : (
                            <span className="text-gray-400">No Image</span>
                          )}
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <span className={`px-4 py-2 rounded-full text-sm font-medium ${
                              curriculum.active 
                                ? 'bg-green-100 text-green-700 border border-green-200' 
                                : 'bg-red-100 text-red-700 border border-red-200'
                            }`}>
                              {curriculum.active ? 'Active' : 'Inactive'}
                            </span>
                            <ToggleSwitch 
                              active={curriculum.active} 
                              onToggle={toggleCurriculumActive}
                              curriculumId={curriculum.id}
                            />
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => openEditModal(curriculum)}
                              className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-xl shadow-sm transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
                              title="Edit Curriculum"
                            >
                              <FiEdit size={16} />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() => deleteCurriculum(curriculum.id)}
                              className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl shadow-sm transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
                              title="Delete Curriculum"
                            >
                              <FiTrash2 size={16} />
                              <span>Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal */}
        <Modal 
          isOpen={isModalOpen} 
          onClose={closeModal}
          title={editingCurriculum ? 'Edit Curriculum' : 'Add New Curriculum'}
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Curriculum Name */}
            <div className="bg-blue-50 p-6 rounded-2xl border-2 border-blue-100 transition-all duration-300 hover:border-blue-200">
              <label className="block text-gray-800 mb-3 text-lg font-semibold">Curriculum Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter curriculum name..."
                className="bg-white border-2 border-gray-300 text-gray-800 p-4 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full transition-all duration-300 placeholder-gray-500 shadow-sm hover:border-blue-400"
                required
              />
            </div>

            {/* Status */}
            <div className="bg-blue-50 p-6 rounded-2xl border-2 border-blue-100 transition-all duration-300 hover:border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <span className="block text-gray-800 font-semibold text-lg">Curriculum Status</span>
                  <p className="text-gray-600 text-sm mt-1">Activate or deactivate this curriculum</p>
                </div>
                <div className="flex items-center gap-3">
                  <Switch
                    checked={formData.active === '1'}
                    onChange={(checked) => {
                      console.log(`🔘 [Switch] Status changed to: ${checked ? 'active' : 'inactive'}`)
                      setFormData(prev => ({ ...prev, active: checked ? '1' : '0' }))
                    }}
                    className={`${formData.active === '1' ? 'bg-blue-600' : 'bg-gray-300'} relative inline-flex h-6 w-12 items-center rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 shadow-sm transform hover:scale-105`}
                  >
                    <span className={`${formData.active === '1' ? 'translate-x-6' : 'translate-x-1'} inline-block h-5 w-5 transform rounded-full bg-white transition-all duration-300 shadow-md`} />
                  </Switch>
                  <span className={`font-semibold ${formData.active === '1' ? 'text-green-600' : 'text-red-600'}`}>
                    {formData.active === '1' ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>

            {/* Curriculum Image */}
            <div className="bg-blue-50 p-6 rounded-2xl border-2 border-blue-100 transition-all duration-300 hover:border-blue-200">
              <label className="block text-gray-800 mb-3 text-lg font-semibold">Curriculum Image</label>
              <div className="flex flex-col items-center justify-center border-2 border-dashed border-blue-200 rounded-2xl p-8 transition-all duration-300 hover:border-blue-400 bg-white hover:bg-blue-25">
                <div className="text-center mb-4">
                  <FiImage className="w-16 h-16 text-blue-400 mx-auto mb-4" />
                  <p className="text-gray-600 text-lg mb-2">Drag & drop your image here</p>
                  <p className="text-gray-500 text-sm">or click to browse files</p>
                </div>
                <label className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-4 rounded-xl cursor-pointer transition-all duration-300 transform hover:scale-105 font-semibold shadow-lg">
                  <span>Choose Image File</span>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/*"
                  />
                </label>
                <p className="text-gray-500 text-sm mt-4">PNG, JPG, GIF - Maximum 10MB</p>
              </div>
              
              {imagePreview && (
                <div className="mt-6 p-6 bg-white rounded-2xl border-2 border-blue-100">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-gray-800 text-lg font-semibold">Image Preview:</p>
                    <button 
                      type="button"
                      onClick={() => {
                        console.log('🗑️ [Modal] Removing image preview')
                        setFormData(prev => ({ ...prev, image: null }))
                        setImagePreview(null)
                      }}
                      className="text-red-500 hover:text-red-600 text-sm transition-colors duration-300 flex items-center gap-2 hover:transform hover:scale-105"
                    >
                      <FiTrash2 size={16} />
                      Remove Image
                    </button>
                  </div>
                  <div className="flex justify-center">
                    <img 
                      src={imagePreview} 
                      alt="Preview" 
                      className="w-32 h-32 object-cover rounded-2xl border-2 border-gray-200 shadow-md"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-6 border-t border-gray-200">
              <button 
                type="button" 
                onClick={closeModal} 
                className="flex-1 bg-gray-500 hover:bg-gray-600 text-white px-6 py-4 rounded-xl shadow-sm transition-all duration-300 transform hover:scale-105 font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
                disabled={isSubmitting}
              >
                <FiX size={20} />
                Cancel
              </button>
              <button 
                type="submit" 
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-4 rounded-xl shadow-lg transition-all duration-300 transform hover:scale-105 font-semibold flex items-center justify-center gap-2 relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                ) : (
                  <span className="relative z-10 flex items-center gap-2">
                    {editingCurriculum ? (
                      <>
                        <FiEdit size={20} />
                        Update Curriculum
                      </>
                    ) : (
                      <>
                        <FiPlus size={20} />
                        Add Curriculum
                      </>
                    )}
                  </span>
                )}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </Layout>
  )
}