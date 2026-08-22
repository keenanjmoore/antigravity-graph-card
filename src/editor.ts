import { LitElement, html, css, TemplateResult } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { fireEvent, HomeAssistant } from 'custom-card-helpers';
import { AntigravityGraphCardConfig } from './types';

const SCHEMA_MAIN = [
  { name: 'entity', selector: { entity: { domain: 'sensor' } } },
  { name: 'name', selector: { text: {} } },
  { name: 'icon', selector: { icon: {} } },
  { name: 'hours_to_show', selector: { number: { min: 1, max: 200, mode: 'slider', step: 1 } } },
  { name: 'points_per_hour', selector: { number: { min: 0.1, max: 70, mode: 'slider', step: 0.5 } } },
  { name: 'aggregate_func', selector: { select: { options: [
    { value: 'avg', label: 'Average / Mean' },
    { value: 'median', label: 'Median (Outlier Protection)' },
    { value: 'min', label: 'Minimum' },
    { value: 'max', label: 'Maximum' },
    { value: 'sum', label: 'Sum (Cumulative Total)' },
    { value: 'last', label: 'Last Value' },
    { value: 'first', label: 'First Value' },
  ] } } },
];

const SCHEMA_GRAPH_STYLE = [
  { name: 'curve_mode', selector: { select: { options: [
    { value: 'smooth', label: 'Bezier Smooth Spline Curve' },
    { value: 'straight', label: 'Straight Point-to-Point Lines' },
    { value: 'stepped', label: 'Stepped Discrete Stairs' },
  ] } } },
  { name: 'smoothing_factor', selector: { number: { min: 0, max: 1.2, mode: 'slider', step: 0.05 } } },
  { name: 'graph_height', selector: { number: { min: 40, max: 500, mode: 'slider', step: 10 } } },
  { name: 'line_width', selector: { number: { min: 0, max: 15, mode: 'slider', step: 0.5 } } },
  { name: 'fill_opacity', selector: { number: { min: 0, max: 100, mode: 'slider', step: 5 } } },
  { name: 'point_size', selector: { number: { min: 0, max: 16, mode: 'slider', step: 1 } } },
  { name: 'show_fill', selector: { boolean: {} } },
  { name: 'show_points', selector: { boolean: {} } },
  { name: 'show_grid', selector: { boolean: {} } },
  { name: 'show_bg_gradient', selector: { boolean: {} } },
  { name: 'animate_on_load', selector: { boolean: {} } },
  { name: 'auto_scale_bounds', selector: { boolean: {} } },
];

const SCHEMA_BADGES = [
  { name: 'show_header', selector: { boolean: {} } },
  { name: 'show_icon', selector: { boolean: {} } },
  { name: 'show_name', selector: { boolean: {} } },
  { name: 'show_state', selector: { boolean: {} } },
  { name: 'show_labels', selector: { boolean: {} } },
  { name: 'show_units', selector: { boolean: {} } },
  { name: 'show_legend', selector: { boolean: {} } },
  { name: 'show_trend', selector: { boolean: {} } },
  { name: 'show_min', selector: { boolean: {} } },
  { name: 'show_avg', selector: { boolean: {} } },
  { name: 'show_median', selector: { boolean: {} } },
  { name: 'show_stddev', selector: { boolean: {} } },
  { name: 'show_max', selector: { boolean: {} } },
  { name: 'show_tooltip', selector: { boolean: {} } },
  { name: 'haptic_feedback', selector: { boolean: {} } },
];

const SCHEMA_THEME = [
  { name: 'theme_preset', selector: { select: { options: [
    { value: 'default', label: 'Default Card Theme' },
    { value: 'glassmorphism', label: 'Frosted Glassmorphism' },
    { value: 'neumorphism', label: 'Soft Neumorphism' },
    { value: 'cyberpunk', label: 'Neon Cyberpunk' },
  ] } } },
  { name: 'border_radius', selector: { number: { min: 0, max: 50, mode: 'slider' } } },
  { name: 'card_padding_vertical', selector: { number: { min: 0, max: 60, mode: 'slider' } } },
  { name: 'card_padding_horizontal', selector: { number: { min: 0, max: 80, mode: 'slider' } } },
];

@customElement('antigravity-graph-card-editor')
export class AntigravityGraphCardEditor extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @state() private _config!: AntigravityGraphCardConfig;

  public setConfig(config: AntigravityGraphCardConfig): void {
    this._config = config;
  }

  private _valueChanged(ev: CustomEvent): void {
    if (!this._config || !this.hass) return;
    const target = ev.target as any;
    if (target.configValue) {
      this._config = {
        ...this._config,
        [target.configValue]: target.checked !== undefined ? target.checked : target.value,
      };
    } else {
      this._config = ev.detail.value;
    }
    fireEvent(this, 'config-changed', { config: this._config });
  }

  render(): TemplateResult {
    if (!this.hass || !this._config) return html``;

    return html`
      <div class="card-config">
        <ha-expansion-panel .header=${'Core Graph Settings'} .expanded=${true}>
          <ha-form
            .hass=${this.hass}
            .data=${this._config}
            .schema=${SCHEMA_MAIN}
            .computeLabel=${(s: any) => s.name.replace(/_/g, ' ').toUpperCase()}
            @value-changed=${this._valueChanged}
          ></ha-form>
        </ha-expansion-panel>

        <ha-expansion-panel .header=${'Graph Design & Spline Options'}>
          <ha-form
            .hass=${this.hass}
            .data=${this._config}
            .schema=${SCHEMA_GRAPH_STYLE}
            .computeLabel=${(s: any) => s.name.replace(/_/g, ' ').toUpperCase()}
            @value-changed=${this._valueChanged}
          ></ha-form>
        </ha-expansion-panel>

        <ha-expansion-panel .header=${'Metrics Badges & Tooltip Controls'}>
          <ha-form
            .hass=${this.hass}
            .data=${this._config}
            .schema=${SCHEMA_BADGES}
            .computeLabel=${(s: any) => s.name.replace(/_/g, ' ').toUpperCase()}
            @value-changed=${this._valueChanged}
          ></ha-form>
        </ha-expansion-panel>

        <ha-expansion-panel .header=${'Theme Presets & Padding'}>
          <ha-form
            .hass=${this.hass}
            .data=${this._config}
            .schema=${SCHEMA_THEME}
            .computeLabel=${(s: any) => s.name.replace(/_/g, ' ').toUpperCase()}
            @value-changed=${this._valueChanged}
          ></ha-form>
        </ha-expansion-panel>
      </div>
    `;
  }

  static styles = css`
    .card-config {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    ha-expansion-panel {
      border: 1px solid var(--divider-color, rgba(150, 150, 150, 0.2));
      border-radius: 8px;
    }
  `;
}
