const express = require("express");
const router = express.Router();
const AppDataSource = require("../config/database");

// POST / - Create a new subject
router.post("/", async (req, res) => {
  try {
    // Extract name, code, credits from req.body
    const { name, code, credits } = req.body;

    // Validate that name, code, and credits are provided
    if (!name || !code || !credits) {
      return res.status(400).json({
        error: "Name, code, and credits are required",
      });
    }

    // Get the Subject repository
    const subjectRepo = AppDataSource.getRepository("Subject");

    // Check if code already exists (must be unique)
    const existingSubject = await subjectRepo.findOne({
      where: { code },
    });

    if (existingSubject) {
      return res.status(400).json({
        error: "Subject code already exists",
      });
    }

    // Create and save the subject
    const subject = subjectRepo.create({ name, code, credits });
    const savedSubject = await subjectRepo.save(subject);

    // Return the created subject with 201 status
    res.status(201).json(savedSubject);
  } catch (error) {
    // Return appropriate error response
    res.status(500).json({ error: error.message });
  }
});

// GET / - Get all subjects
router.get("/", async (req, res) => {
  try {
    // Get the Subject repository
    const subjectRepo = AppDataSource.getRepository("Subject");
    
    // Find all subjects (with students relation)
    const subjects = await subjectRepo.find({
      relations: ["students"],
    });

    // Return the subjects array
    res.json(subjects);
  } catch (error) {
    // Return appropriate error response
    res.status(500).json({ error: error.message });
  }
});

// GET /:id - Get a subject by ID
router.get("/:id", async (req, res) => {
  try {
    // Parse the id from req.params.id
    const subjectId = parseInt(req.params.id);
    
    // Get the Subject repository
    const subjectRepo = AppDataSource.getRepository("Subject");
    
    // Find the subject by id (with students relation)
    const subject = await subjectRepo.findOne({
      where: { id: subjectId },
      relations: ["students"],
    });

    // If not found, return 404
    if (!subject) {
      return res.status(404).json({ error: "Subject not found" });
    }

    // Return the subject
    res.json(subject);
  } catch (error) {
    // Return appropriate error response
    res.status(500).json({ error: error.message });
  }
});

// PUT /:id - Update a subject
router.put("/:id", async (req, res) => {
  try {
    // Extract name, code, credits from req.body
    const { name, code, credits } = req.body;
    
    // Parse the id from req.params.id
    const subjectId = parseInt(req.params.id);
    
    // Get the Subject repository
    const subjectRepo = AppDataSource.getRepository("Subject");

    // Find the subject by id
    const subject = await subjectRepo.findOne({
      where: { id: subjectId },
    });

    // If not found, return 404
    if (!subject) {
      return res.status(404).json({ error: "Subject not found" });
    }

    // If code is being updated, check for uniqueness
    if (code && code !== subject.code) {
      const existingSubject = await subjectRepo.findOne({
        where: { code },
      });

      if (existingSubject) {
        return res.status(400).json({
          error: "Subject code already exists",
        });
      }
    }

    // Update the fields if provided
    if (name) subject.name = name;
    if (code) subject.code = code;
    if (credits) subject.credits = credits;

    // Save the updated subject
    const updatedSubject = await subjectRepo.save(subject);
    
    // Return the updated subject
    res.json(updatedSubject);
  } catch (error) {
    // Return appropriate error response
    res.status(500).json({ error: error.message });
  }
});

// DELETE /:id - Delete a subject
router.delete("/:id", async (req, res) => {
  try {
    // Parse the id from req.params.id
    const subjectId = parseInt(req.params.id);
    
    // Get the Subject repository
    const subjectRepo = AppDataSource.getRepository("Subject");
    
    // Find the subject by id
    const subject = await subjectRepo.findOne({
      where: { id: subjectId },
    });

    // If not found, return 404
    if (!subject) {
      return res.status(404).json({ error: "Subject not found" });
    }

    // Delete the subject
    await subjectRepo.remove(subject);
    
    // Return 204 status (no content)
    res.status(204).send();
  } catch (error) {
    // Return appropriate error response
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

