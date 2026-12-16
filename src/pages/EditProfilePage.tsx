import { ArrowLeft, Camera, Save, User } from 'lucide-react'
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, CardBody, CardHeader, Input } from '../components'
import { useAuth, useToast } from '../hooks'
import { extractApiError, profileService } from '../services'

export function EditProfilePage() {
  const { user, refreshProfile } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const [name, setName] = useState(user?.name ?? '')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(user?.profile_photo ?? null)
  const [saving, setSaving] = useState(false)

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      notify({ title: 'Invalid format', message: 'Only JPG, PNG, and WEBP images are allowed.', tone: 'error' })
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      notify({ title: 'File too large', message: 'Maximum image size is 5 MB.', tone: 'error' })
      return
    }
    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!user?.email) return
    const trimmedName = name.trim()
    if (!trimmedName) {
      notify({ title: 'Name is required', tone: 'warning' })
      return
    }

    setSaving(true)
    try {
      await profileService.updateProfile(user.email, trimmedName)
      if (selectedFile) {
        await profileService.uploadProfilePhoto(user.email, selectedFile)
      }
      await refreshProfile()
      notify({ title: 'Profile updated', tone: 'success' })
      navigate('/profile')
    } catch (err) {
      notify({ title: 'Update failed', message: extractApiError(err), tone: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6 animate-fade-in">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5050F0] hover:underline cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Profile
      </button>

      <Card>
        <CardHeader title="Edit Profile" subtitle="Update display name and profile photo" />
        <CardBody>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex items-center gap-4">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt={name}
                  className="h-16 w-16 rounded-2xl border border-[#ECEFF8] object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EEF0FF] text-[#5050F0]">
                  <User className="h-7 w-7" />
                </div>
              )}

              <label className="inline-flex items-center gap-2 rounded-xl border border-[#E2E6F5] bg-white px-3.5 py-2 text-xs font-semibold text-[#5050F0] hover:border-[#D0D7FF] cursor-pointer">
                <Camera className="h-4 w-4" />
                <span>Choose Photo</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            <Input
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              leftIcon={<User className="h-4 w-4" />}
            />

            <Input
              label="Email Address"
              value={user?.email ?? ''}
              disabled
              helperText="Email cannot be changed."
            />

            <Button type="submit" fullWidth loading={saving} leftIcon={<Save className="h-4 w-4" />}>
              {saving ? 'Saving changes...' : 'Save Changes'}
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  )
}
