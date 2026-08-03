import { useAppStore } from "@/store";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import apiClient from "@/lib/api-client";
import {
  ADD_PROFILE_IMAGE_ROUTE,
  HOST,
  REMOVE_PROFILE_IMAGE_ROUTE,
  UPDATE_PROFLE_ROUTE,
} from "@/lib/constants";
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { colors, getColor } from "@/lib/utils";
import { motion } from "framer-motion";
import { ArrowLeft, Camera, Check, Trash2, User } from "lucide-react";
import Logo from "@/components/common/logo";
import AmbientBackground from "@/components/common/ambient-background";

const Profile = () => {
  const { userInfo, setUserInfo } = useAppStore();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [image, setImage] = useState(null);
  const [hovered, setHovered] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const [selectedColor, setSelectedColor] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (userInfo.profileSetup) {
      setFirstName(userInfo.firstName || "");
      setLastName(userInfo.lastName || "");
      setSelectedColor(userInfo.color);
    }
    setUsername(userInfo.username || "");
    setBio(userInfo.bio || "");
    setStatusMessage(userInfo.statusMessage || "");
    if (userInfo.image) {
      setImage(`${HOST}/${userInfo.image}`);
    }
  }, [userInfo]);

  const validateProfile = () => {
    if (!firstName) {
      toast.error("First Name is Required.");
      return false;
    }
    if (!lastName) {
      toast.error("Last Name is Required.");
      return false;
    }
    return true;
  };

  const saveChanges = async () => {
    if (validateProfile()) {
      try {
        setSaving(true);
        const response = await apiClient.post(
          UPDATE_PROFLE_ROUTE,
          {
            firstName,
            lastName,
            color: selectedColor,
            username: username || undefined,
            bio,
            statusMessage,
          },
          { withCredentials: true }
        );
        if (response.status === 200 && response.data) {
          setUserInfo({ ...response.data });
          toast.success("Profile Updated Successfully.");
          navigate("/chat");
        }
      } catch (error) {
        console.log(error);
      } finally {
        setSaving(false);
      }
    }
  };

  const handleImageChange = async (event) => {
    const file = event.target.files[0];
    if (file) {
      const formData = new FormData();
      formData.append("profile-image", file);
      const response = await apiClient.post(ADD_PROFILE_IMAGE_ROUTE, formData, {
        withCredentials: true,
      });
      if (response.status === 200 && response.data.image) {
        setUserInfo({ ...userInfo, image: response.data.image });
        toast.success("Image updated successfully.");
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteImage = async () => {
    try {
      const response = await apiClient.delete(REMOVE_PROFILE_IMAGE_ROUTE, {
        withCredentials: true,
      });
      if (response.status === 200) {
        setUserInfo({ ...userInfo, image: null });
        toast.success("Image Removed Successfully.");
        setImage(undefined);
      }
    } catch (error) {
      console.log({ error });
    }
  };

  const handleFileInputClick = () => {
    fileInputRef.current.click();
  };

  const handleNavigate = () => {
    if (userInfo.profileSetup) {
      navigate("/chat");
    } else {
      toast.error("Please setup profile.");
    }
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-background p-4 md:p-8">
      <AmbientBackground />

      <motion.div
        className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl border border-white/[0.08] bg-card/50 p-6 shadow-lift backdrop-blur-2xl sm:p-10"
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="mb-8 flex items-center justify-between">
          <button
            type="button"
            onClick={handleNavigate}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-muted-foreground transition-all hover:border-primary/30 hover:bg-white/[0.06] hover:text-foreground"
            aria-label="Go back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <Logo size="sm" />
          <div className="w-10" />
        </div>

        <div className="mb-8 text-center">
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Craft your <span className="gradient-text">presence</span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Add a photo and name so others know who you are.
          </p>
        </div>

        <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-start">
          <div
            className="relative shrink-0"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >
            <div className="absolute -inset-1 rounded-full bg-gradient-to-br from-primary/40 to-accent/40 opacity-60 blur-md" />
            <Avatar className="relative h-32 w-32 overflow-hidden rounded-full border-2 border-white/10 sm:h-40 sm:w-40">
              {image ? (
                <AvatarImage
                  src={image}
                  alt="profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div
                  className={`flex h-full w-full items-center justify-center text-4xl font-semibold uppercase sm:text-5xl ${getColor(selectedColor)}`}
                >
                  {firstName
                    ? firstName.split("").shift()
                    : userInfo.email.split("").shift()}
                </div>
              )}
            </Avatar>
            <motion.button
              type="button"
              className="absolute inset-0 flex items-center justify-center rounded-full bg-black/60 opacity-0 transition-opacity hover:opacity-100 focus:opacity-100"
              style={{ opacity: hovered ? 1 : undefined }}
              onClick={image ? handleDeleteImage : handleFileInputClick}
              aria-label={image ? "Remove profile image" : "Upload profile image"}
              whileHover={{ scale: 1.02 }}
            >
              {image ? (
                <Trash2 className="h-7 w-7 text-rose-400" />
              ) : (
                <Camera className="h-7 w-7 text-white" />
              )}
            </motion.button>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              onChange={handleImageChange}
              accept=".png, .jpg, .jpeg, .svg, .webp"
              name="profile-image"
            />
          </div>

          <div className="flex w-full flex-col gap-4">
            <div className="relative">
              <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Email"
                type="email"
                className="pl-11 opacity-60"
                disabled
                value={userInfo.email}
                aria-label="Email"
              />
            </div>
            <Input
              placeholder="First Name"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              aria-label="First Name"
            />
            <Input
              placeholder="Last Name"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              aria-label="Last Name"
            />
            <Input
              placeholder="Username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              aria-label="Username"
            />
            <Input
              placeholder="Bio"
              type="text"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              aria-label="Bio"
            />
            <Input
              placeholder="Status message"
              type="text"
              value={statusMessage}
              onChange={(e) => setStatusMessage(e.target.value)}
              aria-label="Status message"
            />

            <div>
              <p className="mb-3 text-xs font-medium uppercase tracking-widest text-muted-foreground">
                Accent color
              </p>
              <div className="flex gap-3" role="radiogroup" aria-label="Avatar accent color">
                {colors.map((color, index) => (
                  <button
                    type="button"
                    key={index}
                    role="radio"
                    aria-checked={selectedColor === index}
                    aria-label={`Color ${index + 1}`}
                    className={`relative h-9 w-9 rounded-full transition-all duration-300 ${color} ${
                      selectedColor === index
                        ? "scale-110 ring-2 ring-primary ring-offset-2 ring-offset-background shadow-glow"
                        : "hover:scale-105 opacity-80 hover:opacity-100"
                    }`}
                    onClick={() => setSelectedColor(index)}
                  >
                    {selectedColor === index && (
                      <Check className="absolute inset-0 m-auto h-4 w-4" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <Button
          size="xl"
          className="mt-10 w-full"
          onClick={saveChanges}
          disabled={saving}
        >
          {saving ? "Saving…" : "Save & continue"}
        </Button>
      </motion.div>
    </div>
  );
};

export default Profile;
