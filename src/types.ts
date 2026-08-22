import { LovelaceCardConfig, ActionConfig } from 'custom-card-helpers';

export interface GraphThreshold {
  value: number;
  color: string;
  label?: string;
}

export interface GraphEntityConfig {
  entity: string;
  name?: string;
  color?: string;
  show_fill?: boolean;
  fill_opacity?: number;
  y_axis?: 'left' | 'right';
  show_points?: boolean;
  point_size?: number;
  line_width?: number;
  thresholds?: GraphThreshold[];
}

export interface AntigravityGraphCardConfig extends LovelaceCardConfig {
  type: string;
  entity?: string;
  name?: string;
  icon?: string;
  icon_color?: string;
  entities?: (string | GraphEntityConfig)[];
  
  // Historical Data Fetching & Statistical Aggregations
  hours_to_show?: number;
  points_per_hour?: number;
  detail?: number;
  aggregate_func?: 'avg' | 'mean' | 'median' | 'min' | 'max' | 'sum' | 'last' | 'first' | 'stddev' | 'delta';

  // Advanced Curve Smoothing & Spline Interpolation
  curve_mode?: 'smooth' | 'straight' | 'stepped';
  smoothing_factor?: number; // Tension for Catmull-Rom / Bezier curves (0.1 to 1.0)

  // Sizing & Layering
  graph_height?: number;
  line_width?: number;
  fill_opacity?: number;
  show_fill?: boolean;
  show_points?: boolean;
  point_size?: number;
  
  // Dynamic Color Thresholds
  color_thresholds?: GraphThreshold[];
  color_thresholds_transition?: 'smooth' | 'hard';

  // Axes, Grid & Bounds
  show_legend?: boolean;
  show_axes?: boolean;
  show_grid?: boolean;
  show_labels?: boolean;
  show_units?: boolean;
  show_bg_gradient?: boolean;
  animate_on_load?: boolean;
  auto_scale_bounds?: boolean;
  y_min?: number;
  y_max?: number;
  y_soft_min?: number;
  y_soft_max?: number;

  // Header & Metrics Badges
  show_header?: boolean;
  show_icon?: boolean;
  show_name?: boolean;
  show_state?: boolean;
  show_min?: boolean;
  show_max?: boolean;
  show_avg?: boolean;
  show_median?: boolean;
  show_stddev?: boolean;
  show_trend?: boolean;

  // Interaction & Tooltip
  show_tooltip?: boolean;
  haptic_feedback?: boolean;
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
  double_tap_action?: ActionConfig;

  // Theme & Visual Layout
  theme_preset?: 'default' | 'glassmorphism' | 'neumorphism' | 'cyberpunk' | 'minimal_flat' | 'sunset_gradient' | 'oled_black';
  bg_color?: string;
  bg_opacity?: number;
  border_radius?: number;
  card_border_width?: number;
  card_border_color?: string;
  card_padding_vertical?: number;
  card_padding_horizontal?: number;

  // Typography
  font_size_primary?: number;
  font_size_secondary?: number;
  text_color_primary?: string;
  text_color_secondary?: string;
}
