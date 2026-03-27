'use client'

import { useState, useRef, useCallback } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Camera, Loader2, AlertCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const MAX_SIZE = 2 * 1024 * 1024 // 2MB
const VALID_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']

interface ImageUploaderProps {
  userId: string
  type: 'avatar' | 'cover'
  currentUrl: string | null
  onUploaded: (url: string) => void
}

export function ImageUploader({ userId, type, currentUrl, onUploaded }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [imageLoaded, setImageLoaded] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentUrl)
  const fileRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  const isAvatar = type === 'avatar'

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setError(null)

    // Validate type
    if (!VALID_TYPES.includes(file.type)) {
      setError('Only PNG, JPG, and WebP images are allowed')
      return
    }

    // Validate size
    if (file.size > MAX_SIZE) {
      setError('Image must be under 2MB')
      return
    }

    setUploading(true)
    setImageLoaded(false)

    // Create local preview immediately
    const localPreview = URL.createObjectURL(file)
    setPreviewUrl(localPreview)

    try {
      const ext = file.name.split('.').pop() || 'jpg'
      const fileName = `${userId}/${type}_${Date.now()}.${ext}`

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('user-assets')
        .upload(fileName, file, { cacheControl: '3600', upsert: true })

      if (uploadError) throw uploadError

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('user-assets')
        .getPublicUrl(fileName)

      // Update profile
      const column = type === 'avatar' ? 'avatar_url' : 'cover_url'
      const { error: dbError } = await supabase
        .from('profiles')
        .update({ [column]: publicUrl })
        .eq('id', userId)

      if (dbError) throw dbError

      setPreviewUrl(publicUrl)
      onUploaded(publicUrl)

      // Cleanup local preview
      URL.revokeObjectURL(localPreview)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
      setPreviewUrl(currentUrl)
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }, [userId, type, currentUrl, onUploaded, supabase])

  if (isAvatar) {
    return (
      <div className="relative group">
        {/* Avatar */}
        <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-zinc-900 overflow-hidden bg-zinc-800 shadow-xl relative">
          {/* Skeleton */}
          {!imageLoaded && previewUrl && (
            <div className="absolute inset-0 bg-zinc-700 animate-pulse rounded-full" />
          )}

          {previewUrl ? (
            <motion.img
              key={previewUrl}
              src={previewUrl}
              alt="Avatar"
              className="w-full h-full object-cover"
              onLoad={() => setImageLoaded(true)}
              initial={{ opacity: 0 }}
              animate={{ opacity: imageLoaded ? 1 : 0 }}
              transition={{ duration: 0.4 }}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-4xl font-bold text-white">
              U
            </div>
          )}

          {/* Upload overlay */}
          <AnimatePresence>
            {uploading && (
              <motion.div
                className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-full"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Loader2 size={24} className="text-white animate-spin" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Camera button */}
        <button
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="absolute -bottom-1 -right-1 w-8 h-8 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-600 rounded-full flex items-center justify-center text-white shadow-lg border-2 border-zinc-900 transition opacity-0 group-hover:opacity-100 focus:opacity-100"
        >
          <Camera size={14} />
        </button>

        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleFileSelect} />

        {error && (
          <div className="absolute -bottom-8 left-0 right-0 flex items-center gap-1 text-[10px] text-red-400 whitespace-nowrap">
            <AlertCircle size={10} />{error}
          </div>
        )}
      </div>
    )
  }

  // Cover photo
  return (
    <div className="relative group">
      <div className="h-36 sm:h-48 w-full overflow-hidden rounded-t-2xl bg-zinc-800 relative" style={{ aspectRatio: '3/1' }}>
        {/* Skeleton */}
        {!imageLoaded && previewUrl && (
          <div className="absolute inset-0 bg-zinc-700 animate-pulse" />
        )}

        {previewUrl ? (
          <motion.img
            key={previewUrl}
            src={previewUrl}
            alt="Cover"
            className="w-full h-full object-cover"
            onLoad={() => setImageLoaded(true)}
            initial={{ opacity: 0 }}
            animate={{ opacity: imageLoaded ? 1 : 0 }}
            transition={{ duration: 0.5 }}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600" />
        )}

        {/* Upload overlay */}
        <AnimatePresence>
          {uploading && (
            <motion.div
              className="absolute inset-0 bg-black/50 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="flex items-center gap-2 text-white text-sm font-medium">
                <Loader2 size={18} className="animate-spin" />
                Uploading...
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Camera button */}
      <button
        onClick={() => fileRef.current?.click()}
        disabled={uploading}
        className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 bg-black/50 hover:bg-black/70 disabled:bg-zinc-800 backdrop-blur-sm rounded-lg text-white text-xs font-medium shadow-lg transition opacity-0 group-hover:opacity-100 focus:opacity-100"
      >
        <Camera size={12} /> Edit Cover
      </button>

      <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleFileSelect} />

      {error && (
        <div className="absolute bottom-3 left-3 flex items-center gap-1 px-2.5 py-1 bg-red-900/80 rounded-lg text-xs text-red-200">
          <AlertCircle size={12} />{error}
        </div>
      )}
    </div>
  )
}
