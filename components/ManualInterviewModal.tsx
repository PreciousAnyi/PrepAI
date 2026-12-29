"use client";

import React, { useState } from "react";
import TextInput from "@/components/TextInput";
import Button from "@/components/Button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Upload } from "react-feather";
import { createInterview } from "@/lib/actions/interview.action";

interface ManualInterviewModalProps {
  onClose: () => void;
  onSubmit: () => void;
}

const ManualInterviewModal: React.FC<ManualInterviewModalProps> = ({
  onClose,
  onSubmit,
}) => {
  const [role, setRole] = useState("");
  const [techStack, setTechStack] = useState("");
  const [amount, setAmount] = useState(""); 
  const [type, setType] = useState("Technical");
  const [level, setLevel] = useState("Junior");
  const [brandLogo, setBrandLogo] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      // Upload brandLogo to Cloudinary if it exists
      let brandLogoUrl = null;
      if (brandLogo) {
        const formData = new FormData();
        formData.append("file", brandLogo);
        formData.append(
          "upload_preset",
          process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!
        );

        const res = await fetch(
          `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
          {
            method: "POST",
            body: formData,
          }
        );

        const cloudinaryData = await res.json();
        if (cloudinaryData.secure_url) {
          brandLogoUrl = cloudinaryData.secure_url;
        } else {
          throw new Error("Cloudinary upload failed");
        }
      }

      const result = await createInterview({
        type,
        role,
        level,
        techstack: techStack,
        amount,
        brandLogo: brandLogoUrl,
      });

      if (result.success) onSubmit();
      else setError(result.message);
    } catch (error) {
      console.error("Error submitting interview:", error);
      setError("We couldn't create your interview. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBrandLogo(file);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center px-4"
    >
      <div className="w-full max-w-xl p-6 sm:p-10 rounded-[28px] bg-[#1A1A1A] border border-[#303030] space-y-2 relative max-h-[90vh]">
        <div className="text-center space-y-2">
          <h3 className="font-sora text-2xl font-bold text-white">
            Create an Interview
          </h3>
          <p className="font-redhat text-[#D6E0FF] text-base">
            Manually create an interview to be taken later.
          </p>
        </div>

        <TextInput
          label="What role are you interested in?"
          placeholder="e.g. Frontend Development"
          value={role}
          onChange={(value) => setRole(value)}
        />

        <div className="flex flex-col sm:flex-row gap-4">
          <TextInput
            label="Enter your tech stack"
            placeholder="e.g. React, Javascript"
            value={techStack}
            onChange={(value) => setTechStack(value)}
          />

          <TextInput
            label="How many questions?"
            type="number"
            placeholder="e.g. 5"
            value={amount}
            onChange={(value) => setAmount(value)} 
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="w-full">
            <label htmlFor="type" className="block pb-2 text-white">
              Interview type
            </label>
            <Select onValueChange={(value) => setType(value)}>
              <SelectTrigger className="w-full min-h-[60px]">
                <SelectValue placeholder="Technical" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="Technical">Technical</SelectItem>
                  <SelectItem value="Non-technical">Non-Technical</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="w-full">
            <label htmlFor="level" className="block pb-2 text-white">
              Level
            </label>
            <Select onValueChange={(value) => setLevel(value)}>
              <SelectTrigger className="w-full min-h-[60px]">
                <SelectValue placeholder="Junior" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="Junior">Junior</SelectItem>
                  <SelectItem value="Mid-level">Mid-level</SelectItem>
                  <SelectItem value="Senior">Senior</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <input
            type="file"
            accept="image/png, image/jpeg"
            id="brand-logo"
            className="hidden"
            onChange={handleFileChange}
          />
          <Button
            type="button"
            height="60px"
            fill={false}
            onClick={() => document.getElementById("brand-logo")?.click()}
            text={
              brandLogo ? (
                <div className="flex gap-3 items-center font-redhat text-text-secondary text-sm sm:text-base">
                  ✅ <p>{brandLogo.name}</p>
                </div>
              ) : (
                <div className="flex gap-3 items-center font-redhat text-text-secondary text-sm sm:text-base">
                  <Upload />
                  <p>Upload brand logo</p>
                </div>
              )
            }
          />
        </div>

        {error && (
          <p role="alert" className="text-red-400 font-redhat text-sm">
            {error}
          </p>
        )}

        <Button
          text={isSubmitting ? "Creating..." : "Create Interview"}
          height="60px"
          fill={true}
          onClick={handleSubmit}
          disabled={isSubmitting}
        />
      </div>
    </div>
  );
};

export default ManualInterviewModal;
