import { LitElement, html, css, PropertyValues, TemplateResult, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { forwardHaptic, handleAction, HomeAssistant } from 'custom-card-helpers';
import { AntigravityGraphCardConfig, GraphEntityConfig } from './types';

// Safe Haptic Dispatcher
function safeForwardHaptic(type: any, enabled = true) {
  if (!enabled) return;
  try {
    forwardHaptic(type);
  } catch {
    // Ignore on unsupported webviews
  }
}

interface DataPoint {
  x: number; // Timestamp in ms
  y: number; // Value
}

interface EntityGraphData {
  entityId: string;
  name: string;
  unit: string;
  color: string;
  points: DataPoint[];
  min: number;
  max: number;
  avg: number;
  median: number;
  stddev: number;
  current: number;
  trend: number;
  yAxis: 'left' | 'right';
}

// Math Statistical Helpers
function calcMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function calcStdDev(values: number[], mean: number): number {
  if (values.length === 0) return 0;
  const squareDiffs = values.map(v => Math.pow(v - mean, 2));
  const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / values.length;
  return Math.sqrt(avgSquareDiff);
}

interface CachedHistory {
  timestamp: number;
  data: any[][];
}
const HISTORY_CACHE = new Map<string, CachedHistory>();
const HISTORY_CACHE_TTL_MS = 45000;

@customElement('antigravity-graph-card')
export class AntigravityGraphCard extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @state() private config!: AntigravityGraphCardConfig;
  @state() private _graphData: EntityGraphData[] = [];
  @state() private _loading = true;
  @state() private _hoverPoint: { x: number; y: number; val: number; time: string; name: string; unit: string; color: string } | null = null;

  public static getStubConfig(): Record<string, unknown> {
    return {
      entity: "sensor.temperature",
      name: "Temperature History",
      hours_to_show: 24,
      points_per_hour: 4,
      aggregate_func: "avg",
      curve_mode: "smooth",
      smoothing_factor: 0.5,
      graph_height: 140,
      line_width: 3,
      fill_opacity: 25,
      show_fill: true,
      show_points: false,
      show_header: true,
      show_icon: true,
      show_name: true,
      show_state: true,
      show_min: true,
      show_max: true,
      show_avg: true,
      show_median: true,
      show_stddev: false,
      show_trend: true,
      show_tooltip: true,
      haptic_feedback: true,
      theme_preset: "default",
      border_radius: 12,
      card_padding_vertical: 12,
      card_padding_horizontal: 16,
    };
  }

  public static async getConfigElement() {
    await import('./editor');
    return document.createElement('antigravity-graph-card-editor');
  }

  public setConfig(config: AntigravityGraphCardConfig) {
    if (!config) throw new Error("Invalid configuration");
    this.config = {
      hours_to_show: 24,
      points_per_hour: 4,
      aggregate_func: 'avg',
      curve_mode: 'smooth',
      smoothing_factor: 0.5,
      graph_height: 140,
      line_width: 3,
      fill_opacity: 25,
      show_fill: true,
      show_points: false,
      point_size: 4,
      show_legend: true,
      show_axes: true,
      show_grid: true,
      show_labels: true,
      show_units: true,
      show_bg_gradient: true,
      animate_on_load: true,
      auto_scale_bounds: true,
      show_header: true,
      show_icon: true,
      show_name: true,
      show_state: true,
      show_min: true,
      show_max: true,
      show_avg: true,
      show_median: true,
      show_stddev: false,
      show_trend: true,
      show_tooltip: true,
      haptic_feedback: true,
      theme_preset: 'default',
      border_radius: 12,
      card_padding_vertical: 12,
      card_padding_horizontal: 16,
      ...config,
    };
  }

  protected shouldUpdate(changedProps: PropertyValues): boolean {
    if (changedProps.has('config') || changedProps.has('_graphData') || changedProps.has('_loading') || changedProps.has('_hoverPoint')) {
      return true;
    }
    if (changedProps.has('hass') && this.config) {
      const entities = this._getEntities();
      const oldHass = changedProps.get('hass') as HomeAssistant | undefined;
      if (!oldHass) return true;
      for (const e of entities) {
        if (oldHass.states[e] !== this.hass.states[e]) return true;
      }
    }
    return false;
  }

  protected firstUpdated() {
    this._fetchHistory();
  }

  protected updated(changedProps: PropertyValues) {
    if (changedProps.has('config')) {
      this._fetchHistory();
    }
  }

  private _getEntities(): string[] {
    if (this.config.entities && this.config.entities.length > 0) {
      return this.config.entities.map(e => typeof e === 'string' ? e : e.entity);
    }
    return this.config.entity ? [this.config.entity] : [];
  }

  private async _fetchHistory() {
    if (!this.hass) return;
    const entities = this._getEntities();
    if (entities.length === 0) {
      this._loading = false;
      return;
    }

    this._loading = true;
    const hours = this.config.hours_to_show ?? 24;
    const startTime = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
    const cacheKey = `${entities.slice().sort().join(',')}_${hours}`;

    try {
      const cached = HISTORY_CACHE.get(cacheKey);
      let historyData: any[][];

      if (cached && Date.now() - cached.timestamp < HISTORY_CACHE_TTL_MS) {
        historyData = cached.data;
      } else {
        historyData = await this.hass.callApi<any[][]>(
          'GET',
          `history/period/${startTime}?filter_entity_id=${entities.join(',')}&significant_changes_only=0&minimal_response`
        );
        HISTORY_CACHE.set(cacheKey, { timestamp: Date.now(), data: historyData });
      }

      const parsedGraphs: EntityGraphData[] = [];
      const pointsPerHour = this.config.points_per_hour ?? 4;
      const bucketMs = (3600 * 1000) / pointsPerHour;

      entities.forEach((entityId, index) => {
        const stateObj = this.hass.states[entityId];
        const rawHistory = historyData.find(h => h.length > 0 && h[0].entity_id === entityId) || [];
        const entityConfig = (this.config.entities?.[index] as GraphEntityConfig) || {};
        
        const name = entityConfig.name || this.config.name || stateObj?.attributes?.friendly_name || entityId;
        const unit = stateObj?.attributes?.unit_of_measurement || '';
        let color = entityConfig.color || (index === 0 ? 'var(--primary-color, #03a9f4)' : `hsl(${index * 90 + 30}, 85%, 55%)`);

        const rawPoints: DataPoint[] = [];
        rawHistory.forEach(entry => {
          const val = parseFloat(entry.state);
          if (!isNaN(val)) {
            const time = new Date(entry.last_updated || entry.last_changed).getTime();
            rawPoints.push({ x: time, y: val });
          }
        });

        if (stateObj && !isNaN(parseFloat(stateObj.state))) {
          const liveVal = parseFloat(stateObj.state);
          const liveTime = Date.now();
          if (rawPoints.length === 0 || rawPoints[rawPoints.length - 1].x < liveTime - 10000) {
            rawPoints.push({ x: liveTime, y: liveVal });
          }
        }

        // Single-Pass O(N) Streaming Compact Bucket Aggregation Engine (Zero-Allocation Reducer)
        const points: DataPoint[] = [];
        if (rawPoints.length > 0) {
          const startTimeMs = Date.now() - hours * 3600 * 1000;
          const numBuckets = Math.ceil((hours * 3600 * 1000) / bucketMs);
          const func = this.config.aggregate_func || 'avg';
          const isMedian = func === 'median';

          interface CompactBucket {
            count: number;
            sum: number;
            min: number;
            max: number;
            first: number;
            last: number;
            values?: number[];
          }

          const buckets: CompactBucket[] = [];
          for (let b = 0; b < numBuckets; b++) {
            buckets.push({ count: 0, sum: 0, min: Infinity, max: -Infinity, first: 0, last: 0 });
          }

          for (let i = 0; i < rawPoints.length; i++) {
            const p = rawPoints[i];
            const bIdx = Math.floor((p.x - startTimeMs) / bucketMs);
            if (bIdx >= 0 && bIdx < numBuckets) {
              const b = buckets[bIdx];
              if (b.count === 0) {
                b.count = 1;
                b.sum = p.y;
                b.min = p.y;
                b.max = p.y;
                b.first = p.y;
                b.last = p.y;
                if (isMedian) b.values = [p.y];
              } else {
                b.count++;
                b.sum += p.y;
                if (p.y < b.min) b.min = p.y;
                if (p.y > b.max) b.max = p.y;
                b.last = p.y;
                if (isMedian) b.values!.push(p.y);
              }
            }
          }

          for (let b = 0; b < numBuckets; b++) {
            const bucket = buckets[b];
            if (bucket.count > 0) {
              let aggregatedVal = 0;
              if (func === 'min') aggregatedVal = bucket.min;
              else if (func === 'max') aggregatedVal = bucket.max;
              else if (func === 'median' && bucket.values) aggregatedVal = calcMedian(bucket.values);
              else if (func === 'sum') aggregatedVal = bucket.sum;
              else if (func === 'last') aggregatedVal = bucket.last;
              else if (func === 'first') aggregatedVal = bucket.first;
              else aggregatedVal = bucket.sum / bucket.count;

              points.push({ x: startTimeMs + b * bucketMs + bucketMs / 2, y: aggregatedVal });
            }
          }
        }

        const vals = points.map(p => p.y);
        const min = vals.length ? Math.min(...vals) : 0;
        const max = vals.length ? Math.max(...vals) : 0;
        const sum = vals.reduce((a, b) => a + b, 0);
        const avg = vals.length ? sum / vals.length : 0;
        const median = calcMedian(vals);
        const stddev = calcStdDev(vals, avg);
        const current = vals.length ? vals[vals.length - 1] : 0;
        const first = vals.length ? vals[0] : 0;
        const trend = current - first;

        // Color Thresholds Resolution
        if (this.config.color_thresholds && this.config.color_thresholds.length > 0) {
          const sortedThresholds = [...this.config.color_thresholds].sort((a, b) => b.value - a.value);
          const matched = sortedThresholds.find(t => current >= t.value);
          if (matched) color = matched.color;
        }

        parsedGraphs.push({
          entityId,
          name,
          unit,
          color,
          points,
          min: Math.round(min * 10) / 10,
          max: Math.round(max * 10) / 10,
          avg: Math.round(avg * 10) / 10,
          median: Math.round(median * 10) / 10,
          stddev: Math.round(stddev * 100) / 100,
          current: Math.round(current * 10) / 10,
          trend: Math.round(trend * 10) / 10,
          yAxis: entityConfig.y_axis || 'left'
        });
      });

      this._graphData = parsedGraphs;
    } catch (err) {
      console.error('Failed to fetch Home Assistant history data:', err);
    } finally {
      this._loading = false;
    }
  }

  // Bezier Smooth Spline Generator with Configurable Tension
  private _getBezierPath(points: { x: number; y: number }[]): string {
    if (points.length < 2) return '';
    const tension = (this.config.smoothing_factor ?? 0.5) / 3;
    let d = `M ${points[0].x},${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i === 0 ? i : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

      const cp1x = p1.x + (p2.x - p0.x) * tension;
      const cp1y = p1.y + (p2.y - p0.y) * tension;
      const cp2x = p2.x - (p3.x - p1.x) * tension;
      const cp2y = p2.y - (p3.y - p1.y) * tension;

      d += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${p2.x},${p2.y}`;
    }
    return d;
  }

  private _hoverRafId: number | null = null;
  private _onGraphPointerMove(e: PointerEvent, graphWidth: number, graphHeight: number, minX: number, maxX: number) {
    if (this._graphData.length === 0 || !this.config.show_tooltip) return;
    const svgEl = e.currentTarget as SVGElement;
    const rect = svgEl.getBoundingClientRect();
    const touchX = e.clientX - rect.left;

    if (this._hoverRafId !== null) {
      cancelAnimationFrame(this._hoverRafId);
    }

    this._hoverRafId = requestAnimationFrame(() => {
      this._hoverRafId = null;
      // Convert pixel position to time ratio
      const ratio = Math.max(0, Math.min(1, touchX / graphWidth));
      const targetTime = minX + ratio * (maxX - minX);

      // Find nearest point on primary graph via O(log N) Binary Search
      const primary = this._graphData[0];
      if (!primary || primary.points.length === 0) return;

      const pts = primary.points;
      let low = 0;
      let high = pts.length - 1;

      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        if (pts[mid].x < targetTime) low = mid + 1;
        else if (pts[mid].x > targetTime) high = mid - 1;
        else { low = mid; break; }
      }

      const idx = Math.max(0, Math.min(pts.length - 1, low));
      const p1 = pts[idx];
      const p0 = idx > 0 ? pts[idx - 1] : p1;
      const nearest = (Math.abs(p1.x - targetTime) < Math.abs(p0.x - targetTime)) ? p1 : p0;

      const minY = this.config.y_min !== undefined ? this.config.y_min : Math.min(...pts.map(p => p.y));
      const maxY = this.config.y_max !== undefined ? this.config.y_max : Math.max(...pts.map(p => p.y));
      const rangeY = maxY - minY || 1;

      const pxX = ((nearest.x - minX) / (maxX - minX || 1)) * graphWidth;
      const pxY = graphHeight - ((nearest.y - minY) / rangeY) * graphHeight;

      const timeStr = new Date(nearest.x).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      this._hoverPoint = {
        x: pxX,
        y: pxY,
        val: Math.round(nearest.y * 100) / 100,
        time: timeStr,
        name: primary.name,
        unit: primary.unit,
        color: primary.color
      };
    });
  }

  private _onGraphPointerLeave() {
    if (this._hoverRafId !== null) {
      cancelAnimationFrame(this._hoverRafId);
      this._hoverRafId = null;
    }
    this._hoverPoint = null;
  }

  render(): TemplateResult {
    if (!this.config || !this.hass) return html``;

    const firstEntity = this._getEntities()[0];
    const mainStateObj = firstEntity ? this.hass.states[firstEntity] : null;

    const themeClass = `theme-${this.config.theme_preset || 'default'}`;
    const vPadding = this.config.card_padding_vertical ?? 12;
    const hPadding = this.config.card_padding_horizontal ?? 16;
    const borderRadius = this.config.border_radius ?? 12;

    const cardStyle = `
      padding: ${vPadding}px ${hPadding}px;
      border-radius: ${borderRadius}px;
      ${this.config.bg_color ? `background-color: ${this.config.bg_color};` : ''}
    `;

    return html`
      <ha-card class="${themeClass}" style="${cardStyle}">
        ${this.config.show_header !== false ? html`
          <div class="card-header">
            <div class="header-left">
              ${this.config.show_icon !== false ? html`
                <div class="icon-box" style="color: ${this.config.icon_color || 'var(--primary-color)'}">
                  <ha-icon .icon=${this.config.icon || mainStateObj?.attributes?.icon || 'mdi:chart-bell-curve-cumulative'}></ha-icon>
                </div>
              ` : nothing}
              ${this.config.show_name !== false ? html`
                <div class="title-box">
                  <span class="card-title">${this.config.name || mainStateObj?.attributes?.friendly_name || 'Metric History'}</span>
                  ${this.config.show_state !== false && mainStateObj ? html`
                    <span class="card-state">${mainStateObj.state} ${mainStateObj.attributes.unit_of_measurement || ''}</span>
                  ` : nothing}
                </div>
              ` : nothing}
            </div>
          </div>
        ` : nothing}

        ${this._graphData.length > 0 ? this._renderMetricsBadges(this._graphData[0]) : nothing}

        <div class="graph-viewport">
          ${this._loading ? html`<div class="loading-spinner">Loading history...</div>` : this._renderSvgGraph()}
        </div>

        ${this.config.show_legend !== false && this._graphData.length > 1 ? html`
          <div class="legend-container">
            ${this._graphData.map(g => html`
              <div class="legend-item">
                <span class="legend-dot" style="background: ${g.color}"></span>
                <span class="legend-name">${g.name}</span>
                <span class="legend-val">${g.current} ${g.unit}</span>
              </div>
            `)}
          </div>
        ` : nothing}
      </ha-card>
    `;
  }

  private _renderMetricsBadges(data: EntityGraphData): TemplateResult {
    const trendIcon = data.trend > 0 ? '▲' : (data.trend < 0 ? '▼' : '▬');
    const trendClass = data.trend > 0 ? 'up' : (data.trend < 0 ? 'down' : 'neutral');

    return html`
      <div class="metrics-row">
        ${this.config.show_trend !== false ? html`
          <div class="metric-chip ${trendClass}">
            <span class="metric-label">Trend</span>
            <span class="metric-value">${trendIcon} ${Math.abs(data.trend)} ${data.unit}</span>
          </div>
        ` : nothing}
        ${this.config.show_min !== false ? html`
          <div class="metric-chip">
            <span class="metric-label">Min</span>
            <span class="metric-value">${data.min} ${data.unit}</span>
          </div>
        ` : nothing}
        ${this.config.show_avg !== false ? html`
          <div class="metric-chip">
            <span class="metric-label">Avg</span>
            <span class="metric-value">${data.avg} ${data.unit}</span>
          </div>
        ` : nothing}
        ${this.config.show_median !== false ? html`
          <div class="metric-chip">
            <span class="metric-label">Median</span>
            <span class="metric-value">${data.median} ${data.unit}</span>
          </div>
        ` : nothing}
        ${this.config.show_stddev === true ? html`
          <div class="metric-chip">
            <span class="metric-label">StdDev</span>
            <span class="metric-value">±${data.stddev}</span>
          </div>
        ` : nothing}
        ${this.config.show_max !== false ? html`
          <div class="metric-chip">
            <span class="metric-label">Max</span>
            <span class="metric-value">${data.max} ${data.unit}</span>
          </div>
        ` : nothing}
      </div>
    `;
  }

  private _renderSvgGraph(): TemplateResult {
    if (this._graphData.length === 0) return html`<div class="no-data">No history data available</div>`;

    const graphHeight = this.config.graph_height ?? 140;
    const graphWidth = 500; // Normalized SVG Coordinate Space

    // Global Min/Max X across all entities
    const allX = this._graphData.flatMap(g => g.points.map(p => p.x));
    const minX = Math.min(...allX);
    const maxX = Math.max(...allX);
    const rangeX = maxX - minX || 1;

    return html`
      <svg class="svg-graph" 
           viewBox="0 0 ${graphWidth} ${graphHeight}" 
           preserveAspectRatio="none"
           @pointermove=${(e: PointerEvent) => this._onGraphPointerMove(e, graphWidth, graphHeight, minX, maxX)}
           @pointerleave=${this._onGraphPointerLeave}>
        
        <defs>
          ${this._graphData.map((g, idx) => html`
            <linearGradient id="grad-${idx}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${g.color}" stop-opacity="${(this.config.fill_opacity ?? 25) / 100}" />
              <stop offset="100%" stop-color="${g.color}" stop-opacity="0.0" />
            </linearGradient>
          `)}
        </defs>

        ${this.config.show_grid !== false ? html`
          <line x1="0" y1="${graphHeight * 0.25}" x2="${graphWidth}" y2="${graphHeight * 0.25}" class="grid-line" />
          <line x1="0" y1="${graphHeight * 0.5}" x2="${graphWidth}" y2="${graphHeight * 0.5}" class="grid-line" />
          <line x1="0" y1="${graphHeight * 0.75}" x2="${graphWidth}" y2="${graphHeight * 0.75}" class="grid-line" />
        ` : nothing}

        ${this._graphData.map((g, idx) => {
          if (g.points.length < 2) return nothing;

          const minY = this.config.y_min !== undefined ? this.config.y_min : Math.min(...g.points.map(p => p.y));
          const maxY = this.config.y_max !== undefined ? this.config.y_max : Math.max(...g.points.map(p => p.y));
          const rangeY = maxY - minY || 1;

          // Map to SVG coordinates
          const mapped = g.points.map(p => ({
            x: ((p.x - minX) / rangeY ? ((p.x - minX) / rangeX) * graphWidth : 0),
            y: graphHeight - ((p.y - minY) / rangeY) * graphHeight
          }));

          const curveMode = this.config.curve_mode || 'smooth';
          let pathD = '';
          if (curveMode === 'smooth') {
            pathD = this._getBezierPath(mapped);
          } else if (curveMode === 'stepped') {
            pathD = mapped.reduce((acc, p, i) => i === 0 ? `M ${p.x},${p.y}` : `${acc} H ${p.x} V ${p.y}`, '');
          } else {
            pathD = mapped.reduce((acc, p, i) => i === 0 ? `M ${p.x},${p.y}` : `${acc} L ${p.x},${p.y}`, '');
          }

          const fillD = `${pathD} L ${mapped[mapped.length - 1].x},${graphHeight} L ${mapped[0].x},${graphHeight} Z`;
          const lineWidth = this.config.line_width ?? 3;

          return html`
            ${this.config.show_fill !== false ? html`
              <path d="${fillD}" fill="url(#grad-${idx})" />
            ` : nothing}
            
            <path d="${pathD}" 
                  fill="none" 
                  stroke="${g.color}" 
                  stroke-width="${lineWidth}" 
                  stroke-linecap="round" 
                  stroke-linejoin="round" />

            ${this.config.show_points ? mapped.map(p => html`
              <circle cx="${p.x}" cy="${p.y}" r="${this.config.point_size ?? 4}" fill="${g.color}" stroke="#ffffff" stroke-width="1.5" />
            `) : nothing}
          `;
        })}

        ${this._hoverPoint ? html`
          <line x1="${this._hoverPoint.x}" y1="0" x2="${this._hoverPoint.x}" y2="${graphHeight}" class="hover-guide-line" />
          <circle cx="${this._hoverPoint.x}" cy="${this._hoverPoint.y}" r="6" fill="${this._hoverPoint.color}" stroke="#ffffff" stroke-width="2" />
        ` : nothing}
      </svg>

      ${this._hoverPoint ? html`
        <div class="hover-tooltip" style="left: ${Math.min(85, Math.max(15, (this._hoverPoint.x / graphWidth) * 100))}%;">
          <span class="tooltip-val" style="color: ${this._hoverPoint.color}">${this._hoverPoint.val} ${this._hoverPoint.unit}</span>
          <span class="tooltip-time">${this._hoverPoint.time}</span>
        </div>
      ` : nothing}
    `;
  }

  static styles = css`
    :host {
      display: block;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
    }

    ha-card {
      position: relative;
      overflow: hidden;
      box-sizing: border-box;
      outline: none;
      transform: translateZ(0);
      will-change: transform, box-shadow;
      transition: all 0.3s ease;
      touch-action: manipulation;
    }

    /* Theme Presets */
    .theme-glassmorphism {
      background: rgba(255, 255, 255, 0.08) !important;
      backdrop-filter: blur(16px) saturate(180%) !important;
      -webkit-backdrop-filter: blur(16px) saturate(180%) !important;
      border: 1px solid rgba(255, 255, 255, 0.15) !important;
      box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.25) !important;
    }

    .theme-neumorphism {
      background: var(--card-background-color, #1e1e1e) !important;
      box-shadow: 6px 6px 14px rgba(0,0,0,0.4), -6px -6px 14px rgba(255,255,255,0.05) !important;
      border: none !important;
    }

    .theme-cyberpunk {
      background: rgba(10, 10, 20, 0.95) !important;
      border: 1px solid #00ffcc !important;
      box-shadow: 0 0 15px rgba(0, 255, 204, 0.35), inset 0 0 15px rgba(255, 0, 128, 0.2) !important;
    }

    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .icon-box {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--secondary-background-color, rgba(150, 150, 150, 0.15));
    }

    .title-box {
      display: flex;
      flex-direction: column;
    }

    .card-title {
      font-size: 14px;
      font-weight: bold;
      color: var(--primary-text-color);
    }

    .card-state {
      font-size: 12px;
      opacity: 0.75;
      color: var(--secondary-text-color);
    }

    /* Metrics Chips Row */
    .metrics-row {
      display: flex;
      gap: 8px;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }

    .metric-chip {
      display: flex;
      flex-direction: column;
      padding: 4px 10px;
      border-radius: 8px;
      background: var(--secondary-background-color, rgba(150, 150, 150, 0.12));
      font-size: 10px;
    }

    .metric-label {
      opacity: 0.65;
      font-weight: 500;
      color: var(--secondary-text-color);
    }

    .metric-value {
      font-size: 12px;
      font-weight: bold;
      color: var(--primary-text-color);
    }

    .metric-chip.up .metric-value { color: #4caf50; }
    .metric-chip.down .metric-value { color: #f44336; }

    /* SVG Graph Viewport */
    .graph-viewport {
      position: relative;
      width: 100%;
      overflow: visible;
    }

    .svg-graph {
      width: 100%;
      height: 100%;
      overflow: visible;
      touch-action: pan-y;
      cursor: crosshair;
      shape-rendering: geometricPrecision;
      will-change: transform;
      transform: translateZ(0);
    }

    .grid-line {
      stroke: var(--divider-color, rgba(150, 150, 150, 0.15));
      stroke-dasharray: 4 4;
      stroke-width: 1;
    }

    .hover-guide-line {
      stroke: var(--primary-color, #03a9f4);
      stroke-dasharray: 2 2;
      stroke-width: 1.5;
    }

    .hover-tooltip {
      position: absolute;
      top: -30px;
      transform: translateX(-50%);
      background: var(--card-background-color, #222);
      border: 1px solid var(--divider-color, rgba(255, 255, 255, 0.2));
      padding: 4px 8px;
      border-radius: 6px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      display: flex;
      flex-direction: column;
      align-items: center;
      pointer-events: none;
      z-index: 10;
    }

    .tooltip-val {
      font-size: 12px;
      font-weight: bold;
    }

    .tooltip-time {
      font-size: 9px;
      opacity: 0.7;
    }

    /* Legend Row */
    .legend-container {
      display: flex;
      gap: 12px;
      margin-top: 8px;
      justify-content: flex-end;
      flex-wrap: wrap;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
    }

    .legend-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }

    .legend-name { opacity: 0.8; }
    .legend-val { font-weight: bold; }

    .loading-spinner, .no-data {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 120px;
      font-size: 12px;
      opacity: 0.6;
    }
  `;
}

// Register with Home Assistant Custom Card Picker UI
(window as any).customCards = (window as any).customCards || [];
(window as any).customCards.push({
  type: 'antigravity-graph-card',
  name: 'Antigravity Graph Card',
  description: 'Ultra high-performance GPU accelerated graph & metrics history card for Home Assistant',
  preview: true,
  documentationURL: 'https://github.com/home-assistant',
});
