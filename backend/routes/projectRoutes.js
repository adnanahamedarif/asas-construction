
const express = require("express");
const path = require("path");
const fs = require("fs");

const Project = require("../models/Project");
const verifyAdmin = require("../middleware/verifyAdmin");
const upload = require("../middleware/upload");

const router = express.Router();

// Get All Projects
router.get("/", async (req, res) => {
    try {
        const projects = await Project.find().sort({
            createdAt: -1
        });

        res.status(200).json(projects);

    } catch (error) {
        res.status(500).json({
            message: "Failed to load projects"
        });
    }
});

// Get Single Project
router.get("/:id", async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.status(200).json(project);

    } catch (error) {
        res.status(500).json({
            message: "Failed to load project"
        });
    }
});

// Helper: Get uploaded image URLs
function getImageUrls(files) {
    return files.map(file => {
        return "/uploads/projects/" + file.filename;
    });
}

// Helper: Delete uploaded files
function deleteUploadedFiles(files) {
    files.forEach(file => {
        fs.unlink(file.path, error => {
            if (error) {
                console.log("File deletion error:", error.message);
            }
        });
    });
}

// Helper: Delete project images from server
function deleteProjectImages(images) {
    images.forEach(image => {
        if (typeof image !== "string") return;

        const filename = path.basename(image);

        if (!filename || filename === "." || filename === "..") return;

        const imagePath = path.join(
            __dirname,
            "../uploads/projects",
            filename
        );

        fs.unlink(imagePath, error => {
            if (error && error.code !== "ENOENT") {
                console.log("Image deletion error:", error.message);
            }
        });
    });
}

// Add New Project
router.post(
    "/",
    verifyAdmin,
    upload.array("images", 10),
    async (req, res) => {
        try {
            const {
                title,
                location,
                category,
                status,
                description,
                image,
                featured
            } = req.body;

            if (!title || !location || !category || !description) {
                deleteUploadedFiles(req.files || []);

                return res.status(400).json({
                    message: "Please fill in all required fields"
                });
            }

            const uploadedImages = getImageUrls(req.files || []);

            const mainImage = uploadedImages.length > 0
                ? uploadedImages[0]
                : (image || "");

            const newProject = new Project({
                title,
                location,
                category,
                status,
                description,
                image: mainImage,
                images: uploadedImages,
                featured: featured === "true" || featured === true
            });

            await newProject.save();

            res.status(201).json({
                message: "Project added successfully",
                project: newProject
            });

        } catch (error) {
            deleteUploadedFiles(req.files || []);

            console.log(error);

            res.status(500).json({
                message: "Failed to add project"
            });
        }
    }
);

// Update Project
router.put(
    "/:id",
    verifyAdmin,
    upload.array("images", 10),
    async (req, res) => {
        try {
            const project = await Project.findById(req.params.id);

            if (!project) {
                deleteUploadedFiles(req.files || []);

                return res.status(404).json({
                    message: "Project not found"
                });
            }

            const {
                title,
                location,
                category,
                status,
                description,
                image,
                featured
            } = req.body;

            // Update text fields only when provided
            if (title !== undefined) project.title = title;
            if (location !== undefined) project.location = location;
            if (category !== undefined) project.category = category;
            if (status !== undefined) project.status = status;
            if (description !== undefined) project.description = description;

            if (featured !== undefined) {
                project.featured = featured === "true" || featured === true;
            }

            // Keep existing images and add new uploaded images
            const existingImages = project.images || [];
            const uploadedImages = getImageUrls(req.files || []);

            project.images = [
                ...existingImages,
                ...uploadedImages
            ];

            // Set main image
            if (image !== undefined) {
                project.image = image;
            }

            if (uploadedImages.length > 0 && !project.image) {
                project.image = uploadedImages[0];
            }

            await project.save();

            res.status(200).json({
                message: "Project updated successfully",
                project
            });

        } catch (error) {
            deleteUploadedFiles(req.files || []);

            console.log(error);

            res.status(500).json({
                message: "Failed to update project"
            });
        }
    }
);

// Delete Project
router.delete("/:id", verifyAdmin, async (req, res) => {
    try {
        const deletedProject = await Project.findByIdAndDelete(
            req.params.id
        );

        if (!deletedProject) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        // Delete all associated project images
        const images = [
            deletedProject.image,
            ...(deletedProject.images || [])
        ];

        deleteProjectImages(images);

        res.status(200).json({
            message: "Project deleted successfully"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Failed to delete project"
        });
    }
});

module.exports = router;
