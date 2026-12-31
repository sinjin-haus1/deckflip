'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { gql, useMutation } from '@apollo/client';
import {
  Box,
  TextField,
  Button,
  Typography,
  Card,
  CardContent,
  MenuItem,
  Alert,
  CircularProgress,
  LinearProgress,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';

const CREATE_JOB_MUTATION = gql`
  mutation CreateDeckJob($input: CreateDeckJobInput!) {
    createDeckJob(input: $input) {
      _id
      jobType
      deckMaterial
      deckStyle
      description
      location
    }
  }
`;

const GENERATE_VIDEO_MUTATION = gql`
  mutation GenerateVideo($input: GenerateVideoInput!) {
    generateVideo(input: $input) {
      _id
      status
    }
  }
`;

const jobTypes = [
  { value: 'BUILD', label: 'New Build' },
  { value: 'REBUILD', label: 'Rebuild' },
  { value: 'REPAIR', label: 'Repair' },
  { value: 'RESURFACE', label: 'Resurface' },
  { value: 'ADD_ON', label: 'Add-On' },
  { value: 'CUSTOM_DESIGN', label: 'Custom Design' },
];

const deckMaterials = [
  { value: 'COMPOSITE', label: 'Composite (Trex)' },
  { value: 'PRESSURE_TREATED', label: 'Pressure Treated' },
  { value: 'CEDAR', label: 'Cedar' },
  { value: 'IPEX', label: 'IPEX' },
  { value: 'PVC', label: 'PVC' },
  { value: 'METAL', label: 'Metal' },
];

const deckStyles = [
  { value: 'SMALL_PATIO', label: 'Small Patio' },
  { value: 'TWO_TIER', label: 'Two-Tier' },
  { value: 'MULTI_LEVEL', label: 'Multi-Level' },
  { value: 'WRAPAROUND', label: 'Wraparound' },
  { value: 'COVERED', label: 'Covered' },
  { value: 'COMMERCIAL', label: 'Commercial' },
];

const videoStyles = [
  { value: 'DECK_REVEAL', label: 'Deck Reveal' },
  { value: 'DRONE_TRANSFORM', label: 'Drone Transform' },
  { value: 'FRAMING_DETAIL', label: 'Framing Detail' },
  { value: 'OUTDOOR_LIVING', label: 'Outdoor Living' },
  { value: 'BEFORE_AFTER', label: 'Before/After' },
  { value: 'FULL_PROJECT_REVEAL', label: 'Full Project Reveal' },
];

const aspectRatios = [
  { value: 'R9_16', label: '9:16 (TikTok/Reels/Shorts)' },
  { value: 'R1_1', label: '1:1 (Square)' },
  { value: 'R16_9', label: '16:9 (YouTube)' },
];

export function JobUploadForm() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    jobType: 'BUILD',
    deckMaterial: 'COMPOSITE',
    deckStyle: 'TWO_TIER',
    description: '',
    location: '',
    beforeImageUrl: '',
    afterImageUrl: '',
    videoStyle: 'BEFORE_AFTER',
    aspectRatio: 'R9_16',
  });
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);

  const [createJob, { loading: jobLoading }] = useMutation(CREATE_JOB_MUTATION, {
    onError: (err) => setError(err.message),
  });

  const [generateVideo, { loading: videoLoading }] = useMutation(GENERATE_VIDEO_MUTATION, {
    onCompleted: () => {
      router.push('/videos');
    },
    onError: (err) => setError(err.message),
  });

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  const handleImageUrlChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  const handleNext = () => {
    setStep(2);
  };

  const handleSubmit = async () => {
    setError('');
    
    try {
      const { data } = await createJob({
        variables: {
          input: {
            jobType: formData.jobType,
            deckMaterial: formData.deckMaterial,
            deckStyle: formData.deckStyle,
            description: formData.description,
            location: formData.location,
            beforeImageUrl: formData.beforeImageUrl || undefined,
            afterImageUrl: formData.afterImageUrl || undefined,
          },
        },
      });

      if (data?.createDeckJob) {
        await generateVideo({
          variables: {
            input: {
              deckJobId: data.createDeckJob._id,
              beforeImageUrl: formData.beforeImageUrl || 'https://placeholder.com/before.jpg',
              afterImageUrl: formData.afterImageUrl || 'https://placeholder.com/after.jpg',
              style: formData.videoStyle,
              aspectRatio: formData.aspectRatio,
            },
          },
        });
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const loading = jobLoading || videoLoading;

  return (
    <Card sx={{ bgcolor: 'background.paper' }}>
      <CardContent sx={{ p: 4 }}>
        <Typography variant="h5" sx={{ mb: 3 }}>Upload Deck Job</Typography>
        
        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
        
        {loading && (
          <LinearProgress sx={{ mb: 3, '& .MuiLinearProgress-bar': { bgcolor: '#FF6B35' } }} />
        )}

        {/* Step 1: Job Details */}
        {step === 1 && (
          <>
            <Box sx={{ display: 'grid', gap: 3 }}>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2 }}>
                <TextField
                  select
                  label="Job Type"
                  value={formData.jobType}
                  onChange={handleChange('jobType')}
                >
                  {jobTypes.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
                
                <TextField
                  select
                  label="Deck Material"
                  value={formData.deckMaterial}
                  onChange={handleChange('deckMaterial')}
                >
                  {deckMaterials.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
                
                <TextField
                  select
                  label="Deck Style"
                  value={formData.deckStyle}
                  onChange={handleChange('deckStyle')}
                >
                  {deckStyles.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Box>
              
              <TextField
                label="Location"
                value={formData.location}
                onChange={handleChange('location')}
                placeholder="e.g., 123 Main St, Brooklyn, NY"
              />
              
              <TextField
                label="Description"
                value={formData.description}
                onChange={handleChange('description')}
                multiline
                rows={3}
                placeholder="e.g., 1,200 sq ft backyard in Trex composite, 6 tons of base installed"
              />
            </Box>
            
            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="contained"
                onClick={handleNext}
                sx={{ bgcolor: '#FF6B35', '&:hover': { bgcolor: '#E55A25' } }}
              >
                Next: Video Settings
              </Button>
            </Box>
          </>
        )}

        {/* Step 2: Images & Video Settings */}
        {step === 2 && (
          <>
            <Typography variant="h6" sx={{ mb: 2 }}>Before/After Images</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Enter image URLs (or upload to Cloudinary in production)
            </Typography>
            
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3, mb: 4 }}>
              <TextField
                label="Before Image URL"
                value={formData.beforeImageUrl}
                onChange={handleImageUrlChange('beforeImageUrl')}
                placeholder="https://..."
              />
              <TextField
                label="After Image URL"
                value={formData.afterImageUrl}
                onChange={handleImageUrlChange('afterImageUrl')}
                placeholder="https://..."
              />
            </Box>
            
            <Typography variant="h6" sx={{ mb: 2 }}>Video Settings</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <TextField
                select
                label="Video Style"
                value={formData.videoStyle}
                onChange={handleChange('videoStyle')}
              >
                {videoStyles.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
              
              <TextField
                select
                label="Aspect Ratio"
                value={formData.aspectRatio}
                onChange={handleChange('aspectRatio')}
              >
                {aspectRatios.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
            
            <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'space-between' }}>
              <Button
                variant="outlined"
                onClick={() => setStep(1)}
                sx={{ borderColor: 'rgba(255,255,255,0.3)' }}
              >
                Back
              </Button>
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={loading}
                sx={{ bgcolor: '#FF6B35', '&:hover': { bgcolor: '#E55A25' } }}
              >
                {loading ? <CircularProgress size={24} /> : 'Generate Video'}
              </Button>
            </Box>
          </>
        )}
      </CardContent>
    </Card>
  );
}