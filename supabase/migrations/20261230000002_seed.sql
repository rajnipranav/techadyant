-- The four lab areas and 26 technical courses, as published on /courses.
insert into public.lab_areas (id, name, summary, sort) values
  ('ai-quantum', 'AI & Quantum Computing', 'Applied artificial intelligence for farming and engineering, with a working introduction to quantum programming.', 0),
  ('drone-smart-manufacturing', 'Drone & Smart Manufacturing', 'Drones, and the automation, robotics and connected machines of a modern factory.', 1),
  ('reverse-engineering', 'Reverse Engineering', 'Scanning, CAD, inspection and virtual testing of parts.', 2),
  ('agri-tech', 'Agri Tech', 'Drones, sensors and data for better farming.', 3);

insert into public.courses (slug, lab_area_id, title, hours, sort) values
  ('ai-for-agriculture', 'ai-quantum', 'AI for Agriculture', 180, 0),
  ('ai-for-reverse-engineering', 'ai-quantum', 'AI for Reverse Engineering', 150, 1),
  ('quantum-computing', 'ai-quantum', 'Quantum Computing', 60, 2),
  ('artificial-intelligence-and-machine-learning', 'ai-quantum', 'Artificial Intelligence and Machine Learning', 120, 3),
  ('generative-ai-and-large-language-models', 'ai-quantum', 'Generative AI and Large Language Models', 120, 4),
  ('computer-vision-and-image-analytics', 'ai-quantum', 'Computer Vision and Image Analytics', 120, 5),
  ('edge-ai-and-embedded-intelligence', 'ai-quantum', 'Edge AI and Embedded Intelligence', 90, 6),
  ('drone-manufacturing', 'drone-smart-manufacturing', 'Drone Manufacturing', 150, 100),
  ('drone-repair-and-maintenance', 'drone-smart-manufacturing', 'Drone Repair and Maintenance', 90, 101),
  ('industrial-automation', 'drone-smart-manufacturing', 'Industrial Automation', 120, 102),
  ('industrial-robotics-and-collaborative-robots', 'drone-smart-manufacturing', 'Industrial Robotics and Collaborative Robots', 120, 103),
  ('plc-scada-and-hmi-programming', 'drone-smart-manufacturing', 'PLC, SCADA and HMI Programming', 120, 104),
  ('industrial-iot-and-industry-4-0', 'drone-smart-manufacturing', 'Industrial IoT and Industry 4.0', 90, 105),
  ('smart-manufacturing-and-predictive-maintenance', 'drone-smart-manufacturing', 'Smart Manufacturing and Predictive Maintenance', 120, 106),
  ('drone-design', 'reverse-engineering', 'Drone Design', 120, 200),
  ('3d-scanning-and-cad', 'reverse-engineering', '3D Scanning and CAD', 150, 201),
  ('adas-and-digital-twin', 'reverse-engineering', 'ADAS and Digital Twin', 180, 202),
  ('computer-aided-engineering-and-simulation', 'reverse-engineering', 'Computer-Aided Engineering and Simulation', 120, 203),
  ('additive-manufacturing-and-3d-printing', 'reverse-engineering', 'Additive Manufacturing and 3D Printing', 90, 204),
  ('industrial-metrology-and-quality-inspection', 'reverse-engineering', 'Industrial Metrology and Quality Inspection', 90, 205),
  ('agri-drone-applications', 'agri-tech', 'Agri-Drone Applications', 90, 300),
  ('smart-farming', 'agri-tech', 'Smart Farming', 120, 301),
  ('geospatial-intelligence-gis-and-remote-sensing', 'agri-tech', 'Geospatial Intelligence, GIS and Remote Sensing', 120, 302),
  ('precision-agriculture-and-variable-rate-technology', 'agri-tech', 'Precision Agriculture and Variable Rate Technology', 60, 303),
  ('agricultural-automation-and-iot', 'agri-tech', 'Agricultural Automation and IoT', 120, 304),
  ('digital-agronomy-and-crop-health-analytics', 'agri-tech', 'Digital Agronomy and Crop Health Analytics', 150, 305);
