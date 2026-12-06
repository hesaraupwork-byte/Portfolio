const Project = require('../models/Project');
const cloudinary = require('../config/cloudinary');

// @route   GET /api/projects
// @desc    Fetch all projects, newest/ordered first
// @access  Public
exports.getProjects = async (req, res) => {
  try {
    const projects = await Project.find().sort({ order: 1, createdAt: -1 });
    res.json(projects);
  } catch (err) {
    console.error('Get Projects Error:', err.message);
    res.status(500).json({ message: 'Server error fetching projects' });
  }
};

// @route   GET /api/projects/:id
// @desc    Fetch a single project
// @access  Public
exports.getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json(project);
  } catch (err) {
    console.error('Get Project Error:', err.message);
    res.status(500).json({ message: 'Server error fetching project' });
  }
};

const parseTags = (tags) => {
  if (Array.isArray(tags)) return tags.map((tag) => String(tag).trim()).filter(Boolean);
  if (typeof tags === 'string') return tags.split(',').map((tag) => tag.trim()).filter(Boolean);
  return [];
};

const normalizeMediaList = (items) => {
  if (!Array.isArray(items)) return [];
  return items
    .filter((item) => item && item.url && item.publicId)
    .map((item) => ({ url: item.url, publicId: item.publicId }));
};

// @route   POST /api/projects
// @desc    Create a new project (supports both multipart files and direct Cloudinary JSON URLs)
// @access  Private (admin key)
exports.createProject = async (req, res) => {
  const {
    title,
    description,
    category,
    tags,
    projectUrl,
    order,
    imageUrl,
    imagePublicId,
    images: bodyImages,
    videos: bodyVideos,
  } = req.body;
  const coverFile = req.files?.image?.[0];
  const galleryFiles = req.files?.gallery || [];
  const videoFiles = [...(req.files?.videos || []), ...(req.files?.video || [])];

  if (!title || !description) {
    return res.status(400).json({ message: 'Please provide title and description' });
  }

  if (!coverFile && (!imageUrl || !imagePublicId)) {
    return res.status(400).json({ message: 'Please upload a project image' });
  }

  try {
    const coverData = coverFile
      ? await cloudinary.uploadBuffer(coverFile.buffer).then((r) => ({
          url: r.secure_url,
          publicId: r.public_id,
        }))
      : { url: imageUrl, publicId: imagePublicId };

    const galleryResults = await Promise.all(
      galleryFiles.map((file) => cloudinary.uploadBuffer(file.buffer))
    );
    const uploadedImages = [
      ...normalizeMediaList(bodyImages),
      ...galleryResults.map((r) => ({ url: r.secure_url, publicId: r.public_id })),
    ];

    const videoResults = await Promise.all(
      videoFiles.map((file) =>
        cloudinary.uploadBuffer(file.buffer, { resource_type: 'video' })
      )
    );
    const uploadedVideos = [
      ...normalizeMediaList(bodyVideos),
      ...videoResults.map((r) => ({ url: r.secure_url, publicId: r.public_id })),
    ];

    const project = new Project({
      title,
      description,
      category,
      tags: parseTags(tags),
      projectUrl,
      order: order || 0,
      imageUrl: coverData.url,
      imagePublicId: coverData.publicId,
      images: uploadedImages,
      videoUrl: uploadedVideos[0]?.url,
      videoPublicId: uploadedVideos[0]?.publicId,
      videos: uploadedVideos,
    });

    await project.save();
    res.status(201).json(project);
  } catch (err) {
    console.error('Create Project Error:', err.message);
    res.status(500).json({ message: 'Server error creating project' });
  }
};

// @route   PUT /api/projects/:id
// @desc    Update a project, optionally replacing its cover image or appending gallery/videos
// @access  Private (admin key)
exports.updateProject = async (req, res) => {
  const {
    title,
    description,
    category,
    tags,
    projectUrl,
    order,
    imageUrl,
    imagePublicId,
    images: bodyImages,
    videos: bodyVideos,
  } = req.body;
  const coverFile = req.files?.image?.[0];
  const galleryFiles = req.files?.gallery || [];
  const videoFiles = [...(req.files?.videos || []), ...(req.files?.video || [])];

  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (title) project.title = title;
    if (description) project.description = description;
    if (category !== undefined) project.category = category;
    if (tags !== undefined) {
      project.tags = parseTags(tags);
    }
    if (projectUrl !== undefined) project.projectUrl = projectUrl;
    if (order !== undefined) project.order = order;

    if (coverFile) {
      const oldPublicId = project.imagePublicId;
      const uploadResult = await cloudinary.uploadBuffer(coverFile.buffer);
      project.imageUrl = uploadResult.secure_url;
      project.imagePublicId = uploadResult.public_id;
      await cloudinary.uploader.destroy(oldPublicId).catch((err) => {
        console.error('Cloudinary Cleanup Error:', err.message);
      });
    } else if (imageUrl && imagePublicId && imagePublicId !== project.imagePublicId) {
      const oldPublicId = project.imagePublicId;
      project.imageUrl = imageUrl;
      project.imagePublicId = imagePublicId;
      if (oldPublicId) {
        await cloudinary.uploader.destroy(oldPublicId).catch((err) => {
          console.error('Cloudinary Cleanup Error:', err.message);
        });
      }
    }

    const bodyGallery = normalizeMediaList(bodyImages);
    if (bodyGallery.length > 0) {
      project.images.push(...bodyGallery);
    }

    if (galleryFiles.length > 0) {
      const galleryResults = await Promise.all(
        galleryFiles.map((file) => cloudinary.uploadBuffer(file.buffer))
      );
      project.images.push(
        ...galleryResults.map((r) => ({ url: r.secure_url, publicId: r.public_id }))
      );
    }

    const bodyVideoList = normalizeMediaList(bodyVideos);
    const uploadedVideoFiles =
      videoFiles.length > 0
        ? await Promise.all(
            videoFiles.map((file) =>
              cloudinary.uploadBuffer(file.buffer, { resource_type: 'video' })
            )
          )
        : [];
    const newVideos = [
      ...bodyVideoList,
      ...uploadedVideoFiles.map((r) => ({ url: r.secure_url, publicId: r.public_id })),
    ];

    if (newVideos.length > 0) {
      if (project.videoUrl && project.videos.length === 0) {
        project.videos.push({
          url: project.videoUrl,
          publicId: project.videoPublicId,
        });
      }
      project.videos.push(...newVideos);
      if (!project.videoUrl) {
        project.videoUrl = newVideos[0].url;
        project.videoPublicId = newVideos[0].publicId;
      }
    }

    await project.save();
    res.json(project);
  } catch (err) {
    console.error('Update Project Error:', err.message);
    res.status(500).json({ message: 'Server error updating project' });
  }
};

// @route   DELETE /api/projects/:id
// @desc    Delete a project and its Cloudinary image
// @access  Private (admin key)
exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const publicIds = [project.imagePublicId, ...project.images.map((img) => img.publicId)];
    await Promise.all(
      publicIds.map((id) =>
        cloudinary.uploader.destroy(id).catch((err) => {
          console.error('Cloudinary Cleanup Error:', err.message);
        })
      )
    );

    const videoPublicIds = Array.from(
      new Set([
        ...(project.videos || []).map((v) => v.publicId),
        project.videoPublicId,
      ].filter(Boolean))
    );
    await Promise.all(
      videoPublicIds.map((id) =>
        cloudinary.uploader
          .destroy(id, { resource_type: 'video' })
          .catch((err) => {
            console.error('Cloudinary Cleanup Error:', err.message);
          })
      )
    );

    await project.deleteOne();
    res.json({ message: 'Project deleted' });
  } catch (err) {
    console.error('Delete Project Error:', err.message);
    res.status(500).json({ message: 'Server error deleting project' });
  }
};
