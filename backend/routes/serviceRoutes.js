
const express = require("express");
const router = express.Router();

const Service = require("../models/Service");
const verifyAdmin = require("../middleware/verifyAdmin");

// Get all services
router.get("/", async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 });
    res.status(200).json(services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single service
router.get("/:id", async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }

    res.status(200).json(service);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add new service
router.post("/", verifyAdmin, async (req, res) => {
  try {
    const newService = new Service(req.body);
    await newService.save();

    res.status(201).json({
      message: "Service added successfully",
      service: newService
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update service
router.put("/:id", verifyAdmin, async (req, res) => {
  try {
    const updatedService = await Service.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedService) {
      return res.status(404).json({ message: "Service not found" });
    }

    res.status(200).json({
      message: "Service updated successfully",
      service: updatedService
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete service
router.delete("/:id", verifyAdmin, async (req, res) => {
  try {
    const deletedService = await Service.findByIdAndDelete(req.params.id);

    if (!deletedService) {
      return res.status(404).json({ message: "Service not found" });
    }

    res.status(200).json({ message: "Service deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
